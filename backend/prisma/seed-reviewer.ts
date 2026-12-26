import { PrismaClient, RoleName } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'razorpay.reviewer@divyagranth.in';
  const password = 'Review@Divya2026';
  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({ where: { email } });

  const nextReset = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { passwordHash, deletedAt: null },
    });
    await prisma.aICreditWallet.upsert({
      where: { userId: existing.id },
      update: { explanationCredits: 25, imageCredits: 5 },
      create: { userId: existing.id, explanationCredits: 25, imageCredits: 5, resetAt: nextReset },
    });
    console.log(`Updated reviewer user: ${email}`);
  } else {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        referralCode: 'BHAKTI-REVIEW',
        profile: {
          create: {
            fullName: 'Razorpay Reviewer',
            preferredLanguage: 'en',
          },
        },
        roles: {
          create: { role: RoleName.USER },
        },
        aiCreditWallet: {
          create: {
            explanationCredits: 25,
            imageCredits: 5,
            resetAt: nextReset,
          },
        },
      },
    });
    console.log(`Created reviewer user: ${user.email}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
