import { AccessType, DocumentStatus } from '@prisma/client';
import { z } from 'zod';

export const createDocumentSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  categoryId: z.string().uuid(),
  language: z.string().min(2).max(50).default('Hindi'),
  pdfKey: z.string().min(1),
  thumbnailKey: z.string().optional(),
  fileSize: z.coerce.number().int().nonnegative().default(0),
  pageCount: z.coerce.number().int().positive().optional(),
  accessType: z.nativeEnum(AccessType).default(AccessType.FREE),
  isFeatured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().default(0),
});

export const updateDocumentSchema = createDocumentSchema.partial().extend({
  status: z.nativeEnum(DocumentStatus).optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  iconName: z.string().max(50).optional(),
  displayOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

export const activateUserPlanSchema = z.object({
  planCode: z.enum(['TRIAL_7D', 'STARTER_30D', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'UNLIMITED_MONTHLY']),
});

export const createDailyShlokaSchema = z.object({
  sanskritText: z.string().min(2).max(2000),
  transliteration: z.string().max(2000).optional(),
  meaningEn: z.string().min(2).max(2000),
  meaningHi: z.string().min(2).max(2000),
  source: z.string().max(200).optional(),
  displayDate: z.string().datetime(),
});

export const createThoughtSchema = z.object({
  title: z.string().min(2).max(200),
  body: z.string().min(2).max(2000),
  language: z.string().default('Hindi'),
  isPublished: z.boolean().default(true),
});

export const createFestivalSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  festivalDate: z.string().datetime(),
  poojaVidhi: z.string().max(4000).optional(),
});

export const createAudioTrackSchema = z.object({
  title: z.string().min(2).max(200),
  artist: z.string().max(150).optional(),
  category: z.enum(['Bhajan', 'Aarti', 'Mantra', 'Chalisa']).default('Bhajan'),
  language: z.string().default('Hindi'),
  audioKey: z.string().min(1),
  durationSec: z.coerce.number().int().nonnegative().default(0),
  isPremium: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ActivateUserPlanInput = z.infer<typeof activateUserPlanSchema>;
