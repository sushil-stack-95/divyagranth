import { NextFunction, Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { authenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  analyzePalmReading,
  askAstrologerAI,
  generateCombinedReport,
  getDailyRashifal,
  getDetailedRashiRashifal,
  resolvePlaceCoordinates,
} from './astrology.service';
import { calculateVedicBirthChart, INDIAN_CITIES } from './vedic.calculator';

export const astrologyRouter = Router();

const palmLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
});

const birthChartSchema = z.object({
  name: z.string().trim().min(1).max(100),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'DOB must be YYYY-MM-DD'),
  tob: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  timeUnknown: z.boolean().optional().default(false),
  place: z.string().trim().max(250).optional().default('New Delhi, India'),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  tzOffsetHours: z.coerce.number().min(-12).max(14).optional(),
});

const palmReadingSchema = z.object({
  imageDataUrl: z
    .string()
    .min(50)
    .max(2_000_000)
    .refine((v) => v.startsWith('data:image/'), 'Must be an image data URL'),
  hand: z.enum(['left', 'right']).default('right'),
  language: z.enum(['hi', 'en', 'hinglish']).default('hi'),
});

const askSchema = z.object({
  question: z.string().trim().min(3).max(800),
  language: z.enum(['hi', 'en', 'hinglish']).default('hi'),
  chartSummary: z.string().trim().min(10).max(4000),
  palmSummary: z.string().max(3000).optional(),
});

const reportSchema = z.object({
  language: z.enum(['hi', 'en', 'hinglish']).default('hi'),
  chartSummary: z.string().trim().min(10).max(4000),
  palmSummary: z.string().max(3000).optional(),
});

astrologyRouter.get('/cities', (_req: Request, res: Response) => {
  const cities = Object.keys(INDIAN_CITIES)
    .filter((c) => c !== 'delhi' && c !== 'bangalore')
    .map((c) => c.replace(/\b\w/g, (ch) => ch.toUpperCase()));
  res.json({ success: true, data: cities });
});

astrologyRouter.get('/rashifal', (_req: Request, res: Response) => {
  res.json({ success: true, data: getDailyRashifal() });
});

astrologyRouter.get('/rashifal/:sign', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const langParam = String(req.query.lang || 'hi').toLowerCase();
    const language =
      langParam === 'en' || langParam === 'hinglish' ? (langParam as 'en' | 'hinglish') : 'hi';
    const data = await getDetailedRashiRashifal(String(req.params.sign || ''), language);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

astrologyRouter.post(
  '/birth-chart',
  validateBody(birthChartSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as z.infer<typeof birthChartSchema>;
      const coords = await resolvePlaceCoordinates(body.place, body.lat, body.lon);
      const chart = calculateVedicBirthChart({
        ...body,
        lat: coords?.lat ?? body.lat,
        lon: coords?.lon ?? body.lon,
      });
      res.json({ success: true, data: chart });
    } catch (err) {
      next(err);
    }
  },
);

astrologyRouter.post(
  '/palm-reading',
  authenticate,
  palmLimiter,
  validateBody(palmReadingSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await analyzePalmReading(req.user!.sub, req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

astrologyRouter.post(
  '/ask',
  authenticate,
  validateBody(askSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await askAstrologerAI(req.user!.sub, req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

astrologyRouter.post(
  '/combined-report',
  authenticate,
  validateBody(reportSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await generateCombinedReport(req.user!.sub, req.body);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);
