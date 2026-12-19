import { AccessType } from '@prisma/client';
import { NextFunction, Request, Response, Router } from 'express';
import { optionalAuthenticate } from '../../middleware/auth';
import {
  getDocumentViewUrl,
  getPublishedDocumentById,
  listFeaturedDocuments,
  listPublicCategories,
  listPublishedDocuments,
} from './library.service';

export const libraryRouter = Router();

libraryRouter.get('/categories', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await listPublicCategories();
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

libraryRouter.get('/featured', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listFeaturedDocuments();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

libraryRouter.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string) || '';
    const data = await listPublishedDocuments({
      q,
      language: req.query.language as string | undefined,
      categoryId: req.query.categoryId as string | undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

libraryRouter.get('/documents', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listPublishedDocuments({
      categoryId: req.query.categoryId as string | undefined,
      categorySlug: req.query.categorySlug as string | undefined,
      language: req.query.language as string | undefined,
      accessType: req.query.accessType as AccessType | undefined,
      q: req.query.q as string | undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

libraryRouter.get('/documents/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doc = await getPublishedDocumentById(String(req.params.id));
    res.json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
});

libraryRouter.get(
  '/documents/:id/view-url',
  optionalAuthenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await getDocumentViewUrl(String(req.params.id), req.user);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);
