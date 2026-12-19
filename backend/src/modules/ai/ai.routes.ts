import crypto from 'node:crypto';
import { NextFunction, Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { callOpenRouterRestorePageText } from '../../services/ai/openrouter.service';
import {
  explainSchema,
  generateBackgroundSchema,
  summarizeSchema,
  translateSchema,
} from './ai.schema';
import {
  getCredits,
  getUsageHistory,
  runBackgroundGeneration,
  runTextAI,
} from './ai.service';

export const aiRouter = Router();

const restoreLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
});

const restorePageTextSchema = z.object({
  rawText: z.string().max(8000).default(''),
  imageDataUrl: z
    .string()
    .max(1_500_000)
    .refine((v) => !v || v.startsWith('data:image/'), 'Must be an image data URL')
    .optional(),
});

aiRouter.post(
  '/restore-page-text',
  restoreLimiter,
  validateBody(restorePageTextSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { rawText, imageDataUrl } = req.body as {
        rawText: string;
        imageDataUrl?: string;
      };
      if (!rawText.trim() && !imageDataUrl) {
        res.json({ success: true, data: { text: '' } });
        return;
      }

      const config = await prisma.aIModelConfig.findUnique({
        where: { requestType: 'EXPLAIN' },
      });
      const modelId = config?.modelId || 'openai/gpt-4.1-mini';
      const cacheKey = crypto
        .createHash('sha256')
        .update(imageDataUrl ? imageDataUrl.slice(0, 50000) + '|' + rawText : rawText)
        .digest('hex');

      const text = await callOpenRouterRestorePageText({
        modelId,
        rawText,
        imageDataUrl,
        cacheKey,
      });

      res.json({ success: true, data: { text } });
    } catch (err) {
      next(err);
    }
  },
);

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

aiRouter.use(authenticate);
aiRouter.use(aiLimiter);

aiRouter.get('/credits', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const wallet = await getCredits(req.user!.sub);
    res.json({ success: true, data: wallet });
  } catch (err) {
    next(err);
  }
});

aiRouter.get('/usage', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const usage = await getUsageHistory(req.user!.sub);
    res.json({ success: true, data: usage });
  } catch (err) {
    next(err);
  }
});

aiRouter.post(
  '/explain',
  validateBody(explainSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await runTextAI(req.user!.sub, 'EXPLAIN', req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

aiRouter.post(
  '/summarize',
  validateBody(summarizeSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await runTextAI(req.user!.sub, 'SUMMARIZE', req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

aiRouter.post(
  '/translate',
  validateBody(translateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await runTextAI(req.user!.sub, 'TRANSLATE', {
        text: req.body.text,
        language: req.body.targetLanguage,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

aiRouter.post(
  '/generate-background',
  validateBody(generateBackgroundSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await runBackgroundGeneration(req.user!.sub, req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);
