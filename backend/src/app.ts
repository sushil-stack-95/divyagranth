import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { errorHandler } from './middleware/errorHandler';
import { adminRouter } from './modules/admin/admin.routes';
import { aiRouter } from './modules/ai/ai.routes';
import { astrologyRouter } from './modules/astrology/astrology.routes';
import { audioRouter } from './modules/audio/audio.routes';
import { authRouter } from './modules/auth/auth.routes';
import { contentRouter } from './modules/content/content.routes';
import { libraryRouter } from './modules/library/library.routes';
import {
  paymentsRouter,
  subscriptionsRouter,
  webhooksRouter,
} from './modules/payments/payments.routes';
import { readingRouter } from './modules/reading/reading.routes';
import { quotesRouter } from './modules/quotes/quotes.routes';
import { storageRouter } from './modules/storage/storage.routes';
import { trackerRouter } from './modules/tracker/tracker.routes';
import { ttsRouter } from './modules/tts/tts.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(
    express.json({
      limit: '2mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: string }).rawBody = buf.toString('utf8');
      },
    }),
  );

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/v1', apiLimiter);

  app.get('/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', database: 'connected' });
    } catch {
      res.status(503).json({ status: 'error', database: 'disconnected' });
    }
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api/v1/library', libraryRouter);
  app.use('/api/v1/reading', readingRouter);
  app.use('/api/v1/tracker', trackerRouter);
  app.use('/api/v1/audio', audioRouter);
  app.use('/api/v1/content', contentRouter);
  app.use('/api/v1/ai', aiRouter);
  app.use('/api/v1/astrology', astrologyRouter);
  app.use('/api/v1/quotes', quotesRouter);
  app.use('/api/v1/tts', ttsRouter);
  app.use('/api/v1/payments', paymentsRouter);
  app.use('/api/v1/subscriptions', subscriptionsRouter);
  app.use('/api/v1/webhooks', webhooksRouter);
  app.use('/api/v1/storage', storageRouter);

  app.use(errorHandler);
  return app;
}
