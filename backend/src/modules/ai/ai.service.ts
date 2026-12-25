import { AIRequestType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { callOpenRouterImage, callOpenRouterText } from '../../services/ai/openrouter.service';
import { BadRequestError } from '../../utils/errors';
import { getCreditTrackerSummary, getUserDailyAiQuota } from './credits.helper';

const LANGUAGE_LABELS: Record<'hi' | 'en' | 'hinglish', string> = {
  hi: 'Simple Hindi (Devanagari)',
  en: 'Simple English',
  hinglish: 'Simple Hinglish (Hindi in Roman script mixed with English)',
};

async function getModelConfig(requestType: AIRequestType) {
  const config = await prisma.aIModelConfig.findUnique({ where: { requestType } });
  if (!config || !config.isActive) {
    throw new BadRequestError(`AI feature '${requestType}' is currently disabled`);
  }
  return config;
}

async function ensureWalletAndCheckCredits(userId: string, creditType: 'explanation' | 'image', cost: number) {
  let wallet = await prisma.aICreditWallet.findUnique({ where: { userId } });
  if (!wallet) {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    wallet = await prisma.aICreditWallet.create({
      data: { userId, explanationCredits: 5, imageCredits: 2, resetAt: nextMonth },
    });
  }

  // Monthly reset if resetAt passed
  if (new Date() > wallet.resetAt) {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    wallet = await prisma.aICreditWallet.update({
      where: { userId },
      data: { explanationCredits: 5, imageCredits: 2, resetAt: nextMonth },
    });
  }

  const available = creditType === 'explanation' ? wallet.explanationCredits : wallet.imageCredits;
  if (available < cost) {
    throw new BadRequestError(`Insufficient AI ${creditType} credits. Remaining: ${available}`);
  }

  return wallet;
}

async function deductCreditsAtomically(
  userId: string,
  creditType: 'explanation' | 'image',
  cost: number,
  reason: string,
  referenceId: string,
) {
  return prisma.$transaction(async (tx) => {
    const updated =
      creditType === 'explanation'
        ? await tx.aICreditWallet.updateMany({
            where: { userId, explanationCredits: { gte: cost } },
            data: { explanationCredits: { decrement: cost } },
          })
        : await tx.aICreditWallet.updateMany({
            where: { userId, imageCredits: { gte: cost } },
            data: { imageCredits: { decrement: cost } },
          });

    if (updated.count === 0) {
      throw new BadRequestError('Insufficient AI credits');
    }

    await tx.aICreditTransaction.create({
      data: {
        userId,
        creditType,
        amount: -cost,
        reason,
        referenceId,
      },
    });
  });
}

export async function getCredits(userId: string) {
  return getCreditTrackerSummary(userId);
}

export async function getUsageHistory(userId: string) {
  const [requests, transactions] = await Promise.all([
    prisma.aIRequest.findMany({
      where: { userId },
      include: { usage: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.aICreditTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
  ]);
  return { requests, transactions };
}

export async function runTextAI(
  userId: string,
  requestType: 'EXPLAIN' | 'SUMMARIZE' | 'TRANSLATE',
  params: { text: string; language: 'hi' | 'en' | 'hinglish'; contextTitle?: string },
) {
  const config = await getModelConfig(requestType);
  const { dailyUsed, dailyLimit } = await getUserDailyAiQuota(userId);
  if (dailyUsed >= dailyLimit) {
    throw new BadRequestError(
      `Daily AI limit reached (${dailyUsed}/${dailyLimit} today). Upgrade your plan for a higher daily limit.`,
    );
  }
  await ensureWalletAndCheckCredits(userId, 'explanation', config.creditCost);

  const reqRecord = await prisma.aIRequest.create({
    data: {
      userId,
      requestType,
      modelId: config.modelId,
      status: 'PENDING',
    },
  });

  const targetLang = LANGUAGE_LABELS[params.language];
  const systemPrompts: Record<typeof requestType, string> = {
    EXPLAIN: `You are a respectful devotional scripture teacher. Explain the provided text in ${targetLang}. Preserve the original meaning. Clearly separate: 1) Literal Meaning, 2) Spiritual Interpretation, 3) Main Message, 4) Practical Daily Example.`,
    SUMMARIZE: `Summarize this devotional passage concisely in ${targetLang} while preserving its core spiritual message.`,
    TRANSLATE: `Translate the following devotional text accurately into ${targetLang}, preserving reverence and original meaning.`,
  };

  try {
    const result = await callOpenRouterText({
      modelId: config.modelId,
      systemPrompt: systemPrompts[requestType],
      userPrompt: params.contextTitle
        ? `Source: ${params.contextTitle}\n\nText:\n${params.text}`
        : params.text,
      maxTokens: config.maxTokens,
    });

    await deductCreditsAtomically(userId, 'explanation', config.creditCost, requestType, reqRecord.id);

    await prisma.$transaction([
      prisma.aIRequest.update({
        where: { id: reqRecord.id },
        data: { status: 'SUCCEEDED', modelId: result.modelId },
      }),
      prisma.aIUsage.create({
        data: {
          requestId: reqRecord.id,
          userId,
          promptTokens: result.promptTokens,
          completionTokens: result.completionTokens,
          estimatedCostUsd: result.estimatedCostUsd,
        },
      }),
    ]);

    return {
      requestId: reqRecord.id,
      originalText: params.text,
      output: result.content,
      language: params.language,
      modelId: result.modelId,
    };
  } catch (err) {
    await prisma.aIRequest.update({
      where: { id: reqRecord.id },
      data: {
        status: 'FAILED',
        errorMsg: err instanceof Error ? err.message : 'Unknown AI error',
      },
    });
    throw err;
  }
}

export async function runBackgroundGeneration(
  userId: string,
  params: { theme: string; aspectRatio: '1:1' | '9:16' | '16:9' },
) {
  const config = await getModelConfig(AIRequestType.GENERATE_BACKGROUND);
  await ensureWalletAndCheckCredits(userId, 'image', config.creditCost);

  const reqRecord = await prisma.aIRequest.create({
    data: {
      userId,
      requestType: AIRequestType.GENERATE_BACKGROUND,
      modelId: config.modelId,
      status: 'PENDING',
    },
  });

  try {
    const result = await callOpenRouterImage({
      modelId: config.modelId,
      prompt: `Serene Indian devotional background art, ${params.theme}, warm saffron and gold light, peaceful atmosphere`,
      aspectRatio: params.aspectRatio,
    });

    await deductCreditsAtomically(
      userId,
      'image',
      config.creditCost,
      'GENERATE_BACKGROUND',
      reqRecord.id,
    );

    await prisma.$transaction([
      prisma.aIRequest.update({
        where: { id: reqRecord.id },
        data: { status: 'SUCCEEDED', modelId: result.modelId },
      }),
      prisma.aIUsage.create({
        data: {
          requestId: reqRecord.id,
          userId,
          promptTokens: 0,
          completionTokens: 0,
          estimatedCostUsd: result.estimatedCostUsd,
        },
      }),
    ]);

    return {
      requestId: reqRecord.id,
      imageUrl: result.imageUrl,
      aspectRatio: params.aspectRatio,
    };
  } catch (err) {
    await prisma.aIRequest.update({
      where: { id: reqRecord.id },
      data: {
        status: 'FAILED',
        errorMsg: err instanceof Error ? err.message : 'Unknown image AI error',
      },
    });
    throw err;
  }
}
