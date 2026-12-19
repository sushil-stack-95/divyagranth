import { NextFunction, Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate';
import {
  synthesizeDevotionalSpeech,
  TtsVoicePreset,
  VOICE_PRESETS,
} from './tts.service';

export const ttsRouter = Router();

const ttsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const speakSchema = z.object({
  text: z.string().min(2).max(4000),
  preset: z.enum(['satsang_male', 'satsang_female', 'english_calm']).default('satsang_male'),
});

ttsRouter.get('/voices', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: Object.values(VOICE_PRESETS).map((v) => ({
      id: v.id,
      label: v.label,
    })),
  });
});

ttsRouter.post(
  '/speak',
  ttsLimiter,
  validateBody(speakSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { text, preset } = req.body as { text: string; preset: TtsVoicePreset };
      const audioBuffer = await synthesizeDevotionalSpeech(text, preset);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(audioBuffer.length));
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.send(audioBuffer);
    } catch (err) {
      next(err);
    }
  },
);
