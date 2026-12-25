import { PaymentProviderType, Prisma, SubscriptionStatus } from '@prisma/client';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../utils/errors';
import { playBillingProvider, razorpayProvider } from './payment.provider';

export function calculatePlanPricing(basePriceInr: number) {
  const gstPercent = env.GST_PERCENT;
  const gstAmountInr = +((basePriceInr * gstPercent) / 100).toFixed(2);
  const totalAmountInr = +(basePriceInr + gstAmountInr).toFixed(2);
  return { baseAmountInr: basePriceInr, gstPercent, gstAmountInr, totalAmountInr };
}

export async function listActivePlans() {
  const plans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { priceInr: 'asc' },
  });
  return plans.map((p) => ({
    ...p,
    ...calculatePlanPricing(p.priceInr),
  }));
}

export async function getSubscriptionStatus(userId: string) {
  const [activeSub, transactions] = await Promise.all([
    prisma.subscription.findFirst({
      where: {
        userId,
        status: SubscriptionStatus.ACTIVE,
        OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }],
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.paymentTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  return {
    isPremium: Boolean(activeSub),
    isAdFree: Boolean(activeSub?.plan.isAdFree),
    maxPremiumPdfs: activeSub?.plan.maxPremiumPdfs ?? 0,
    subscription: activeSub
      ? {
          id: activeSub.id,
          planCode: activeSub.plan.code,
          planName: activeSub.plan.name,
          provider: activeSub.provider,
          status: activeSub.status,
          currentPeriodStart: activeSub.currentPeriodStart,
          currentPeriodEnd: activeSub.currentPeriodEnd,
        }
      : null,
    recentTransactions: transactions,
  };
}

export async function activateSubscriptionForUser(
  userId: string,
  planCode: string,
  provider: PaymentProviderType,
  providerSubId?: string,
) {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: planCode } });
  if (!plan || !plan.isActive) {
    throw new BadRequestError('Invalid subscription plan');
  }

  const now = new Date();
  const periodEnd = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    await tx.subscription.updateMany({
      where: { userId, status: SubscriptionStatus.ACTIVE },
      data: { status: SubscriptionStatus.CANCELLED },
    });

    const sub = await tx.subscription.create({
      data: {
        userId,
        planId: plan.id,
        provider,
        providerSubId,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
      include: { plan: true },
    });

    await tx.aICreditWallet.upsert({
      where: { userId },
      update: {
        explanationCredits: plan.explanationAllowance,
        imageCredits: plan.imageAllowance,
        resetAt: periodEnd,
      },
      create: {
        userId,
        explanationCredits: plan.explanationAllowance,
        imageCredits: plan.imageAllowance,
        resetAt: periodEnd,
      },
    });

    return sub;
  });
}

export async function createRazorpayOrder(userId: string, planCode: string) {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: planCode } });
  if (!plan || !plan.isActive) {
    throw new NotFoundError('Subscription plan not found');
  }

  const pricing = calculatePlanPricing(plan.priceInr);
  const receipt = `bhakti_${Date.now()}_${userId.slice(0, 6)}`;
  const order = await razorpayProvider.createOrder(pricing.totalAmountInr, receipt);

  await prisma.paymentTransaction.create({
    data: {
      userId,
      provider: PaymentProviderType.RAZORPAY,
      providerOrderId: order.providerOrderId,
      amountInr: Math.round(pricing.totalAmountInr),
      baseAmountInr: pricing.baseAmountInr,
      gstAmountInr: pricing.gstAmountInr,
      gstPercent: pricing.gstPercent,
      status: 'CREATED',
    },
  });

  return {
    ...order,
    pricing,
    plan: {
      code: plan.code,
      name: plan.name,
      priceInr: plan.priceInr,
      durationDays: plan.durationDays,
    },
  };
}

export async function verifyRazorpayPayment(
  userId: string,
  input: {
    planCode: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
) {
  const valid = razorpayProvider.verifyOrderSignature(
    input.razorpayOrderId,
    input.razorpayPaymentId,
    input.razorpaySignature,
  );
  if (!valid) {
    throw new BadRequestError('Invalid Razorpay payment signature');
  }

  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: input.planCode } });
  if (!plan) throw new NotFoundError('Subscription plan not found');

  await prisma.paymentTransaction.updateMany({
    where: { providerOrderId: input.razorpayOrderId, userId },
    data: {
      providerPaymentId: input.razorpayPaymentId,
      status: 'CAPTURED',
    },
  });

  const sub = await activateSubscriptionForUser(
    userId,
    plan.code,
    PaymentProviderType.RAZORPAY,
    input.razorpayPaymentId,
  );

  return sub;
}

export async function verifyGooglePlayPurchase(
  userId: string,
  input: {
    planCode: string;
    packageName: string;
    productId: string;
    purchaseToken: string;
  },
) {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: input.planCode } });
  if (!plan) throw new NotFoundError('Subscription plan not found');

  const verified = await playBillingProvider.verifyPurchaseToken(input);
  if (!verified.valid) {
    throw new BadRequestError('Google Play purchase verification failed');
  }

  await prisma.paymentTransaction.create({
    data: {
      userId,
      provider: PaymentProviderType.GOOGLE_PLAY,
      providerOrderId: verified.orderId,
      providerPaymentId: input.purchaseToken,
      amountInr: plan.priceInr,
      status: 'CAPTURED',
    },
  });

  return activateSubscriptionForUser(
    userId,
    plan.code,
    PaymentProviderType.GOOGLE_PLAY,
    verified.orderId,
  );
}

export async function cancelUserSubscription(userId: string) {
  const updated = await prisma.subscription.updateMany({
    where: { userId, status: SubscriptionStatus.ACTIVE },
    data: { status: SubscriptionStatus.CANCELLED },
  });
  if (updated.count === 0) {
    throw new NotFoundError('No active subscription found');
  }
}

export async function handleRazorpayWebhook(
  rawBody: string,
  signature: string,
  payload: {
    id?: string;
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          notes?: { userId?: string; planCode?: string };
        };
      };
    };
  },
) {
  if (!razorpayProvider.verifyWebhookSignature(rawBody, signature)) {
    throw new UnauthorizedError('Invalid Razorpay webhook signature');
  }

  const eventId = payload.id || `${payload.event || 'unknown'}_${Date.now()}`;
  const eventType = payload.event || 'unknown';

  // Idempotency check
  const existing = await prisma.paymentWebhookEvent.findUnique({ where: { eventId } });
  if (existing) {
    return { status: 'duplicate_ignored', eventId };
  }

  await prisma.paymentWebhookEvent.create({
    data: {
      provider: PaymentProviderType.RAZORPAY,
      eventId,
      eventType,
      payload: payload as Prisma.InputJsonValue,
    },
  });

  const paymentEntity = payload.payload?.payment?.entity;

  if (eventType === 'payment.captured' && paymentEntity?.order_id) {
    await prisma.paymentTransaction.updateMany({
      where: { providerOrderId: paymentEntity.order_id },
      data: {
        providerPaymentId: paymentEntity.id,
        status: 'CAPTURED',
      },
    });

    if (paymentEntity.notes?.userId && paymentEntity.notes?.planCode) {
      await activateSubscriptionForUser(
        paymentEntity.notes.userId,
        paymentEntity.notes.planCode,
        PaymentProviderType.RAZORPAY,
        paymentEntity.id,
      );
    }
  } else if (eventType === 'payment.failed' && paymentEntity?.order_id) {
    await prisma.paymentTransaction.updateMany({
      where: { providerOrderId: paymentEntity.order_id },
      data: { status: 'FAILED' },
    });
  } else if (eventType === 'subscription.cancelled' && paymentEntity?.notes?.userId) {
    await prisma.subscription.updateMany({
      where: { userId: paymentEntity.notes.userId, status: SubscriptionStatus.ACTIVE },
      data: { status: SubscriptionStatus.CANCELLED },
    });
  }

  await prisma.paymentWebhookEvent.update({
    where: { eventId },
    data: { processedAt: new Date() },
  });

  return { status: 'processed', eventId, eventType };
}
