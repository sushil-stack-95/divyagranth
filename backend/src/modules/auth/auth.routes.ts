import { Router, Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../../config/env';
import { authenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.schema';
import {
  changeUserPassword,
  deleteUserAccount,
  getReferralSummary,
  getUserProfile,
  loginUser,
  loginWithGoogle,
  logoutUser,
  registerUser,
  requestPasswordReset,
  resetPasswordWithToken,
} from './auth.service';

export const authRouter = Router();

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.post(
  '/register',
  validateBody(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await registerUser(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  '/login',
  validateBody(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await loginUser(req.body);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.get('/oauth-config', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      googleClientId: env.GOOGLE_CLIENT_ID || null,
      googleAndroidClientId: env.GOOGLE_ANDROID_CLIENT_ID || null,
    },
  });
});

authRouter.post(
  '/google',
  validateBody(googleLoginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await loginWithGoogle(req.body);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  '/forgot-password',
  passwordResetLimiter,
  validateBody(forgotPasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await requestPasswordReset(req.body.email);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  '/reset-password',
  passwordResetLimiter,
  validateBody(resetPasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await resetPasswordWithToken(req.body.token, req.body.newPassword);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await changeUserPassword(req.user!.sub, req.body.currentPassword, req.body.newPassword);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post('/logout', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await logoutUser(req.user!.sub, req.body?.refreshToken);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/profile', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getUserProfile(req.user!.sub);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/referrals', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const summary = await getReferralSummary(req.user!.sub);
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

authRouter.delete('/account', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteUserAccount(req.user!.sub);
    res.json({ success: true, message: 'Account and personal data deleted permanently' });
  } catch (err) {
    next(err);
  }
});
