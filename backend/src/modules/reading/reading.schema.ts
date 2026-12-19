import { z } from 'zod';

const bookTypeEnum = z.enum(['admin', 'personal']);

export const createBookmarkSchema = z.object({
  bookType: bookTypeEnum,
  bookId: z.string().min(1),
  pageNumber: z.coerce.number().int().positive(),
  label: z.string().max(200).optional(),
});

export const createHighlightSchema = z.object({
  bookType: bookTypeEnum,
  bookId: z.string().min(1),
  pageNumber: z.coerce.number().int().positive(),
  selectedText: z.string().min(1).max(2000),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#E58A24'),
});

export const createNoteSchema = z.object({
  bookType: bookTypeEnum,
  bookId: z.string().min(1),
  pageNumber: z.coerce.number().int().positive(),
  content: z.string().min(1).max(4000),
});

export const createSessionSchema = z.object({
  bookType: bookTypeEnum,
  bookId: z.string().min(1),
  durationSeconds: z.coerce.number().int().min(1).max(86400),
  pagesRead: z.coerce.number().int().min(0).default(0),
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime(),
});

export const createPersonalBookSchema = z.object({
  title: z.string().min(1).max(200),
  localPath: z.string().max(500).optional(),
  totalPages: z.coerce.number().int().nonnegative().default(0),
  currentPage: z.coerce.number().int().positive().default(1),
});

export const updatePersonalBookProgressSchema = z.object({
  currentPage: z.coerce.number().int().positive(),
  totalPages: z.coerce.number().int().nonnegative().optional(),
});
