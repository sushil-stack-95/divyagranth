import { z } from 'zod';

export const explainSchema = z.object({
  text: z.string().min(2).max(4000),
  language: z.enum(['hi', 'en', 'hinglish']).default('hi'),
  contextTitle: z.string().max(200).optional(),
});

export const summarizeSchema = z.object({
  text: z.string().min(10).max(8000),
  language: z.enum(['hi', 'en', 'hinglish']).default('hi'),
});

export const translateSchema = z.object({
  text: z.string().min(1).max(4000),
  targetLanguage: z.enum(['hi', 'en', 'hinglish']).default('hi'),
});

export const generateBackgroundSchema = z.object({
  theme: z.string().min(2).max(300),
  aspectRatio: z.enum(['1:1', '9:16', '16:9']).default('1:1'),
});
