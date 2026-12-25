import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  cancelUserSubscription,
  createRazorpayOrder,
  getSubscriptionStatus,
  handleRazorpayWebhook,
  listActivePlans,
  verifyGooglePlayPurchase,
  verifyRazorpayPayment,
} from './payments.service';

export const paymentsRouter = Router();
export const subscriptionsRouter = Router();
export const webhooksRouter = Router();

const createOrderSchema = z.object({
  planCode: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'UNLIMITED_MONTHLY']),
});

const verifyPaymentSchema = z.object({
  planCode: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'UNLIMITED_MONTHLY']),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

const verifyPlaySchema = z.object({
  planCode: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'UNLIMITED_MONTHLY']),
  packageName: z.string().min(1),
  productId: z.string().min(1),
  purchaseToken: z.string().min(10),
});

// Subscriptions
subscriptionsRouter.get('/plans', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const plans = await listActivePlans();
    res.json({ success: true, data: plans });
  } catch (err) {
    next(err);
  }
});

subscriptionsRouter.get('/status', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = await getSubscriptionStatus(req.user!.sub);
    res.json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
});

// Payments
paymentsRouter.post(
  '/create-order',
  authenticate,
  validateBody(createOrderSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const order = await createRazorpayOrder(req.user!.sub, req.body.planCode);
      res.status(201).json({ success: true, data: order });
    } catch (err) {
      next(err);
    }
  },
);

paymentsRouter.post(
  '/verify',
  authenticate,
  validateBody(verifyPaymentSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sub = await verifyRazorpayPayment(req.user!.sub, req.body);
      res.json({ success: true, data: sub });
    } catch (err) {
      next(err);
    }
  },
);

paymentsRouter.post(
  '/create-subscription',
  authenticate,
  validateBody(createOrderSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const order = await createRazorpayOrder(req.user!.sub, req.body.planCode);
      res.status(201).json({ success: true, data: order });
    } catch (err) {
      next(err);
    }
  },
);

paymentsRouter.post('/cancel', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await cancelUserSubscription(req.user!.sub);
    res.json({ success: true, message: 'Subscription cancelled' });
  } catch (err) {
    next(err);
  }
});

paymentsRouter.post(
  '/google-play/verify',
  authenticate,
  validateBody(verifyPlaySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sub = await verifyGooglePlayPurchase(req.user!.sub, req.body);
      res.json({ success: true, data: sub });
    } catch (err) {
      next(err);
    }
  },
);

// Webhooks (Razorpay)
webhooksRouter.post('/razorpay', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const signature = String(req.headers['x-razorpay-signature'] || '');
    const rawBody = (req as Request & { rawBody?: string }).rawBody || JSON.stringify(req.body);
    const result = await handleRazorpayWebhook(rawBody, signature, req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
