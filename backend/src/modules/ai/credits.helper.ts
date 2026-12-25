import { AIRequestType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { BadRequestError } from '../../utils/errors';

export const CREDIT_COSTS = {
  EXPLAIN: 1,
  SUMMARIZE: 1,
  TRANSLATE: 1,
  ASTRO_CHAT: 1,
  PALM_READING: 3,
  GENERATE_BACKGROUND: 5,
  COMBINED_REPORT: 5,
  PREMIUM_PDF_UNLOCK: 2,
} as const;

export async function getUserDailyAiQuota(userId: string): Promise<{ dailyUsed: number; dailyLimit: number }> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const [activeSub, dailyUsed] = await Promise.all([
    prisma.subscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }],
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.aIUsage.count({
      where: { userId, createdAt: { gte: startOfDay } },
    }),
  ]);

  const dailyLimit = activeSub?.plan?.dailyAiLimit ?? 5;
  return { dailyUsed, dailyLimit };
}

export async function assertDailyQuotaAndCredits(userId: string, cost: number): Promise<void> {
  const [{ dailyUsed, dailyLimit }, wallet] = await Promise.all([
    getUserDailyAiQuota(userId),
    prisma.aICreditWallet.findUnique({ where: { userId } }),
  ]);

  if (dailyUsed >= dailyLimit) {
    throw new BadRequestError(
      `Daily AI limit reached (${dailyUsed}/${dailyLimit} today). Upgrade your plan for a higher daily limit.`,
    );
  }
  if (!wallet || wallet.explanationCredits < cost) {
    throw new BadRequestError(
      `Insufficient AI credits (requires ${cost} credits). Refer a friend or purchase a plan.`,
    );
  }
}

export async function deductCreditsAndLogUsage(params: {
  userId: string;
  cost: number;
  reason: string;
  requestType: AIRequestType;
  modelId: string;
}): Promise<number> {
  const updated = await prisma.aICreditWallet.updateMany({
    where: { userId: params.userId, explanationCredits: { gte: params.cost } },
    data: { explanationCredits: { decrement: params.cost } },
  });
  if (updated.count === 0) {
    throw new BadRequestError(`Insufficient AI credits (requires ${params.cost} credits).`);
  }

  const reqRow = await prisma.aIRequest.create({
    data: {
      userId: params.userId,
      requestType: params.requestType,
      modelId: params.modelId,
      status: 'SUCCEEDED',
    },
  });

  await prisma.$transaction([
    prisma.aIUsage.create({
      data: {
        userId: params.userId,
        requestId: reqRow.id,
        promptTokens: 0,
        completionTokens: 0,
        estimatedCostUsd: 0,
      },
    }),
    prisma.aICreditTransaction.create({
      data: {
        userId: params.userId,
        amount: -params.cost,
        creditType: 'EXPLANATION',
        reason: params.reason,
        referenceId: reqRow.id,
      },
    }),
  ]);

  const refreshed = await prisma.aICreditWallet.findUnique({ where: { userId: params.userId } });
  return refreshed?.explanationCredits ?? 0;
}

export async function getCreditTrackerSummary(userId: string) {
  const [wallet, quota, transactions] = await Promise.all([
    prisma.aICreditWallet.findUnique({ where: { userId } }),
    getUserDailyAiQuota(userId),
    prisma.aICreditTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 15,
      select: {
        id: true,
        amount: true,
        creditType: true,
        reason: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    explanationCredits: wallet?.explanationCredits ?? 0,
    imageCredits: wallet?.imageCredits ?? 0,
    resetAt: wallet?.resetAt ?? null,
    dailyUsed: quota.dailyUsed,
    dailyLimit: quota.dailyLimit,
    rateCard: CREDIT_COSTS,
    recentTransactions: transactions.map((t) => ({
      id: t.id,
      delta: t.amount,
      creditKind: t.creditType,
      reason: t.reason,
      createdAt: t.createdAt,
    })),
  };
}
