import { RoleName } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { sendPasswordResetEmail } from '../../services/email/resend.service';
import { AppError, BadRequestError, UnauthorizedError } from '../../utils/errors';
import { GoogleLoginInput, LoginInput, RegisterInput } from './auth.schema';

export const REFERRER_BONUS_CREDITS = 25;
export const REFEREE_BONUS_CREDITS = 10;

function generateReferralCode(): string {
  return `BHAKTI-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signTokens(userId: string, email: string, roles: RoleName[]) {
  const isDemo = email.toLowerCase() === 'demo@bhaktiapp.local';
  const accessTtl = env.JWT_ACCESS_EXPIRES_IN === '15m' ? '30d' : env.JWT_ACCESS_EXPIRES_IN;
  const accessToken = jwt.sign(
    { sub: userId, email, roles },
    env.JWT_ACCESS_SECRET,
    { expiresIn: (isDemo ? '10m' : accessTtl) as jwt.SignOptions['expiresIn'] },
  );

  const refreshToken = jwt.sign(
    { sub: userId, email, roles, jti: crypto.randomUUID() },
    env.JWT_REFRESH_SECRET,
    { expiresIn: (isDemo ? '10m' : env.JWT_REFRESH_EXPIRES_IN) as jwt.SignOptions['expiresIn'] },
  );

  return { accessToken, refreshToken, isDemo };
}

export async function registerUser(input: RegisterInput) {
  const normalizedEmail = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new BadRequestError('An account with this email already exists');
  }

  let referrer: { id: string } | null = null;
  if (input.referralCode && input.referralCode.trim().length > 0) {
    const code = input.referralCode.trim().toUpperCase();
    referrer = await prisma.user.findFirst({
      where: { referralCode: code, deletedAt: null, isActive: true },
      select: { id: true },
    });
    if (!referrer) {
      throw new BadRequestError('Invalid referral code');
    }
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const newUserReferralCode = generateReferralCode();
  const initialExplanationCredits = 5 + (referrer ? REFEREE_BONUS_CREDITS : 0);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        referralCode: newUserReferralCode,
        referredById: referrer?.id ?? null,
        profile: {
          create: {
            fullName: input.fullName,
            preferredLanguage: input.preferredLanguage,
          },
        },
        roles: {
          create: { role: RoleName.USER },
        },
        aiCreditWallet: {
          create: {
            explanationCredits: initialExplanationCredits,
            imageCredits: 2,
            resetAt: nextMonth,
          },
        },
      },
      include: {
        profile: true,
        roles: true,
      },
    });

    if (referrer) {
      const referral = await tx.referral.create({
        data: {
          referrerId: referrer.id,
          refereeId: created.id,
          referrerCredits: REFERRER_BONUS_CREDITS,
          refereeCredits: REFEREE_BONUS_CREDITS,
        },
      });

      await tx.aICreditWallet.upsert({
        where: { userId: referrer.id },
        update: { explanationCredits: { increment: REFERRER_BONUS_CREDITS } },
        create: {
          userId: referrer.id,
          explanationCredits: 5 + REFERRER_BONUS_CREDITS,
          imageCredits: 2,
          resetAt: nextMonth,
        },
      });

      await tx.aICreditTransaction.createMany({
        data: [
          {
            userId: created.id,
            creditType: 'explanation',
            amount: REFEREE_BONUS_CREDITS,
            reason: 'REFERRAL_BONUS_REFEREE',
            referenceId: referral.id,
          },
          {
            userId: referrer.id,
            creditType: 'explanation',
            amount: REFERRER_BONUS_CREDITS,
            reason: 'REFERRAL_BONUS_REFERRER',
            referenceId: referral.id,
          },
        ],
      });
    }

    return created;
  });

  const roles = user.roles.map((r) => r.role);
  const tokens = signTokens(user.id, user.email, roles);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await prisma.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: hashToken(tokens.refreshToken),
      expiresAt,
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName ?? '',
      preferredLanguage: user.profile?.preferredLanguage ?? 'hi',
      referralCode: user.referralCode,
      roles,
    },
    ...tokens,
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    include: { profile: true, roles: true },
  });

  if (!user || user.deletedAt || !user.isActive) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.passwordHash) {
    throw new UnauthorizedError('This account uses Google Sign-In. Please continue with Google.');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const roles = user.roles.map((r) => r.role);
  const tokens = signTokens(user.id, user.email, roles);

  const expiresAt = tokens.isDemo
    ? new Date(Date.now() + 10 * 60 * 1000)
    : (() => {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        return d;
      })();
  await prisma.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: hashToken(tokens.refreshToken),
      deviceInfo: input.deviceInfo,
      expiresAt,
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName ?? '',
      preferredLanguage: user.profile?.preferredLanguage ?? 'hi',
      referralCode: user.referralCode,
      roles,
    },
    ...(tokens.isDemo ? { demoExpiresInSeconds: 600 } : {}),
    ...tokens,
  };
}

export async function logoutUser(userId: string, refreshToken?: string) {
  if (refreshToken) {
    await prisma.userSession.updateMany({
      where: {
        userId,
        refreshTokenHash: hashToken(refreshToken),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  } else {
    await prisma.userSession.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}

export async function getUserProfile(userId: string) {
  let user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      roles: true,
      aiCreditWallet: true,
    },
  });

  if (!user || user.deletedAt) {
    throw new UnauthorizedError('User not found');
  }

  if (!user.referralCode) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { referralCode: generateReferralCode() },
      include: { profile: true, roles: true, aiCreditWallet: true },
    });
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.profile?.fullName ?? '',
    preferredLanguage: user.profile?.preferredLanguage ?? 'hi',
    avatarUrl: user.profile?.avatarUrl ?? null,
    referralCode: user.referralCode,
    roles: user.roles.map((r) => r.role),
    credits: user.aiCreditWallet
      ? {
          explanationCredits: user.aiCreditWallet.explanationCredits,
          imageCredits: user.aiCreditWallet.imageCredits,
          resetAt: user.aiCreditWallet.resetAt,
        }
      : null,
  };
}

export async function getReferralSummary(userId: string) {
  const profile = await getUserProfile(userId);
  const referrals = await prisma.referral.findMany({
    where: { referrerId: userId },
    include: {
      referee: {
        select: {
          email: true,
          profile: { select: { fullName: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 25,
  });

  const totalCreditsEarned = referrals.reduce((acc, r) => acc + r.referrerCredits, 0);

  return {
    referralCode: profile.referralCode,
    sharePath: `/?ref=${profile.referralCode}`,
    rewards: {
      refereeBonusCredits: REFEREE_BONUS_CREDITS,
      referrerBonusCredits: REFERRER_BONUS_CREDITS,
    },
    totalReferrals: referrals.length,
    totalCreditsEarned,
    recentReferrals: referrals.map((r) => ({
      id: r.id,
      name: r.referee.profile?.fullName || r.referee.email.split('@')[0],
      creditsEarned: r.referrerCredits,
      createdAt: r.createdAt,
    })),
  };
}

export interface GoogleTokenPayload {
  sub: string;
  email: string;
  email_verified: string | boolean;
  name?: string;
  picture?: string;
  aud: string;
}

export async function verifyGoogleIdToken(idToken: string): Promise<GoogleTokenPayload> {
  const allowedAudiences = [env.GOOGLE_CLIENT_ID, env.GOOGLE_ANDROID_CLIENT_ID].filter(Boolean);
  if (allowedAudiences.length === 0) {
    throw new AppError(
      503,
      'Google OAuth2 is not configured on the server (set GOOGLE_CLIENT_ID in .env)',
      'OAUTH_NOT_CONFIGURED',
    );
  }

  const res = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
  );
  if (!res.ok) {
    throw new UnauthorizedError('Invalid Google ID token');
  }

  const payload = (await res.json()) as GoogleTokenPayload;
  const isVerified = payload.email_verified === true || payload.email_verified === 'true';
  if (!isVerified || !payload.email || !payload.sub) {
    throw new UnauthorizedError('Google account email is not verified');
  }

  if (!allowedAudiences.includes(payload.aud)) {
    throw new UnauthorizedError('Google token audience mismatch');
  }

  return payload;
}

export async function loginWithGoogle(
  input: GoogleLoginInput,
  verifier: (token: string) => Promise<GoogleTokenPayload> = verifyGoogleIdToken,
) {
  const googleUser = await verifier(input.idToken);
  const normalizedEmail = googleUser.email.toLowerCase();

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ googleId: googleUser.sub }, { email: normalizedEmail }],
    },
    include: { profile: true, roles: true },
  });

  if (user && (user.deletedAt || !user.isActive)) {
    throw new UnauthorizedError('Account is disabled');
  }

  if (user && !user.googleId) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleId: googleUser.sub },
      include: { profile: true, roles: true },
    });
  }

  if (!user) {
    let referrer: { id: string } | null = null;
    if (input.referralCode && input.referralCode.trim().length > 0) {
      const code = input.referralCode.trim().toUpperCase();
      referrer = await prisma.user.findFirst({
        where: { referralCode: code, deletedAt: null, isActive: true },
        select: { id: true },
      });
      if (!referrer) {
        throw new BadRequestError('Invalid referral code');
      }
    }

    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const newUserReferralCode = generateReferralCode();
    const initialCredits = 5 + (referrer ? REFEREE_BONUS_CREDITS : 0);

    user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: normalizedEmail,
          googleId: googleUser.sub,
          referralCode: newUserReferralCode,
          referredById: referrer?.id ?? null,
          profile: {
            create: {
              fullName: googleUser.name || normalizedEmail.split('@')[0],
              avatarUrl: googleUser.picture,
              preferredLanguage: 'hi',
            },
          },
          roles: {
            create: { role: RoleName.USER },
          },
          aiCreditWallet: {
            create: {
              explanationCredits: initialCredits,
              imageCredits: 2,
              resetAt: nextMonth,
            },
          },
        },
        include: { profile: true, roles: true },
      });

      if (referrer) {
        const referral = await tx.referral.create({
          data: {
            referrerId: referrer.id,
            refereeId: created.id,
            referrerCredits: REFERRER_BONUS_CREDITS,
            refereeCredits: REFEREE_BONUS_CREDITS,
          },
        });

        await tx.aICreditWallet.upsert({
          where: { userId: referrer.id },
          update: { explanationCredits: { increment: REFERRER_BONUS_CREDITS } },
          create: {
            userId: referrer.id,
            explanationCredits: 5 + REFERRER_BONUS_CREDITS,
            imageCredits: 2,
            resetAt: nextMonth,
          },
        });

        await tx.aICreditTransaction.createMany({
          data: [
            {
              userId: created.id,
              creditType: 'explanation',
              amount: REFEREE_BONUS_CREDITS,
              reason: 'REFERRAL_BONUS_REFEREE',
              referenceId: referral.id,
            },
            {
              userId: referrer.id,
              creditType: 'explanation',
              amount: REFERRER_BONUS_CREDITS,
              reason: 'REFERRAL_BONUS_REFERRER',
              referenceId: referral.id,
            },
          ],
        });
      }

      return created;
    });
  }

  const roles = user.roles.map((r) => r.role);
  const tokens = signTokens(user.id, user.email, roles);

  const expiresAt = tokens.isDemo
    ? new Date(Date.now() + 10 * 60 * 1000)
    : (() => {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        return d;
      })();
  await prisma.userSession.create({
    data: {
      userId: user.id,
      refreshTokenHash: hashToken(tokens.refreshToken),
      deviceInfo: input.deviceInfo,
      expiresAt,
    },
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName ?? '',
      preferredLanguage: user.profile?.preferredLanguage ?? 'hi',
      referralCode: user.referralCode,
      roles,
    },
    ...(tokens.isDemo ? { demoExpiresInSeconds: 600 } : {}),
    ...tokens,
  };
}

export async function deleteUserAccount(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) {
    throw new UnauthorizedError('User not found');
  }

  const anonymizedEmail = `deleted_${user.id}@deleted.bhaktiapp.local`;
  await prisma.$transaction([
    prisma.userSession.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
    prisma.bookmark.deleteMany({ where: { userId } }),
    prisma.highlight.deleteMany({ where: { userId } }),
    prisma.readingNote.deleteMany({ where: { userId } }),
    prisma.userBook.deleteMany({ where: { userId } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        email: anonymizedEmail,
        passwordHash: null,
        googleId: null,
        isActive: false,
        deletedAt: new Date(),
      },
    }),
  ]);
}

export async function requestPasswordReset(email: string) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { profile: true },
  });

  if (!user || user.deletedAt || !user.isActive) {
    return {
      sent: true,
      message: 'If an account exists for this email, a password reset link has been sent.',
    };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const baseUrl = env.WEB_APP_URL.replace(/\/+$/, '');
  const resetUrl = `${baseUrl}/?resetToken=${encodeURIComponent(rawToken)}`;

  await sendPasswordResetEmail({
    to: user.email,
    fullName: user.profile?.fullName || user.email.split('@')[0],
    resetUrl,
    resetToken: rawToken,
  });

  return {
    sent: true,
    message: 'If an account exists for this email, a password reset link has been sent.',
    ...(env.NODE_ENV === 'test' ||
    (env.NODE_ENV !== 'production' && user.email.startsWith('test_') && user.email.endsWith('@bhaktiapp.local'))
      ? { testResetToken: rawToken }
      : {}),
  };
}

export async function resetPasswordWithToken(token: string, newPassword: string) {
  const tokenHash = hashToken(token.trim());
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt <= new Date() || !record.user || record.user.deletedAt) {
    throw new BadRequestError('Invalid or expired password reset token');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.userSession.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  return { reset: true, message: 'Password updated successfully. You can now sign in.' };
}

export async function changeUserPassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.deletedAt) {
    throw new BadRequestError('User not found');
  }

  if (user.passwordHash) {
    if (!currentPassword) {
      throw new BadRequestError('Current password is required');
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Current password is incorrect');
    }
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return { updated: true, message: 'Password updated successfully.' };
}
