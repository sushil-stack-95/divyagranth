import crypto from 'node:crypto';
import { NextFunction, Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { validateBody } from '../../middleware/validate';
import { NotFoundError } from '../../utils/errors';

export const quotesRouter = Router();

const shareLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const createShareSchema = z.object({
  quote: z.string().trim().min(1).max(2000),
  source: z.string().trim().min(1).max(200).default('DivyaGranth'),
  docId: z.string().trim().min(1).max(120).optional(),
  pageNumber: z.coerce.number().int().positive().max(10000).optional(),
});

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

function generateShortCode(length = 8): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

quotesRouter.post(
  '/share',
  shareLimiter,
  validateBody(createShareSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { quote, source, docId, pageNumber } = req.body as z.infer<typeof createShareSchema>;
      let code = generateShortCode(8);
      for (let attempt = 0; attempt < 4; attempt++) {
        const existing = await prisma.sharedQuote.findUnique({ where: { code } });
        if (!existing) break;
        code = generateShortCode(8);
      }

      const created = await prisma.sharedQuote.create({
        data: {
          code,
          quote,
          source,
          docId: docId ?? null,
          pageNumber: pageNumber ?? null,
        },
        select: {
          code: true,
          quote: true,
          source: true,
          docId: true,
          pageNumber: true,
          createdAt: true,
        },
      });

      res.status(201).json({ success: true, data: created });
    } catch (err) {
      next(err);
    }
  },
);

quotesRouter.get('/:code', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const code = String(req.params.code || '').trim();
    if (!code) {
      throw new NotFoundError('Shared quote not found');
    }

    const item = await prisma.sharedQuote.findUnique({ where: { code } });
    if (!item) {
      throw new NotFoundError('Shared quote not found');
    }

    await prisma.sharedQuote.update({
      where: { id: item.id },
      data: { viewCount: { increment: 1 } },
    });

    res.json({
      success: true,
      data: {
        code: item.code,
        quote: item.quote,
        source: item.source,
        docId: item.docId,
        pageNumber: item.pageNumber,
        viewCount: item.viewCount + 1,
        createdAt: item.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});
