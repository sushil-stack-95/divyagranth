import { DocumentStatus, RoleName } from '@prisma/client';
import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import { authenticate, requireRole } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { UploadPurpose } from '../../services/storage/storage.service';
import { BadRequestError } from '../../utils/errors';
import {
  activateUserPlanSchema,
  createAudioTrackSchema,
  createCategorySchema,
  createDailyShlokaSchema,
  createDocumentSchema,
  createFestivalSchema,
  createThoughtSchema,
  updateCategorySchema,
  updateDocumentSchema,
} from './admin.schema';
import {
  activateUserSubscription,
  createAudioTrack,
  createCategory,
  createDevotionalThought,
  createDocument,
  createFestival,
  deactivateUserSubscription,
  deleteFestival,
  getAdminPreviewUrl,
  getDashboardStats,
  listAdminDocuments,
  listAdminFestivals,
  listAdminUsers,
  listSubscriptionPlans,
  publishDocument,
  softDeleteDocument,
  unpublishDocument,
  updateCategory,
  updateDocument,
  uploadAdminAsset,
  upsertDailyShloka,
} from './admin.service';

export const adminRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

adminRouter.use(authenticate);

adminRouter.get(
  '/dashboard',
  requireRole(RoleName.CONTENT_ADMIN, RoleName.SUPPORT_ADMIN, RoleName.FINANCE_ADMIN),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/documents/upload',
  requireRole(RoleName.CONTENT_ADMIN),
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new BadRequestError('File is required');
      }
      const purpose = (req.body.purpose as UploadPurpose) || 'pdf';
      if (!['pdf', 'thumbnail', 'audio'].includes(purpose)) {
        throw new BadRequestError('Invalid upload purpose');
      }
      const result = await uploadAdminAsset(req.user!.sub, purpose, req.file);
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/documents',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(createDocumentSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doc = await createDocument(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: doc });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get(
  '/documents',
  requireRole(RoleName.CONTENT_ADMIN, RoleName.SUPPORT_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = req.query.status as DocumentStatus | undefined;
      const categoryId = req.query.categoryId as string | undefined;
      const q = req.query.q as string | undefined;
      const docs = await listAdminDocuments({ status, categoryId, q });
      res.json({ success: true, data: docs });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.patch(
  '/documents/:id',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(updateDocumentSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doc = await updateDocument(req.user!.sub, String(req.params.id), req.body);
      res.json({ success: true, data: doc });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/documents/:id/publish',
  requireRole(RoleName.CONTENT_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doc = await publishDocument(req.user!.sub, String(req.params.id));
      res.json({ success: true, data: doc });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/documents/:id/unpublish',
  requireRole(RoleName.CONTENT_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doc = await unpublishDocument(req.user!.sub, String(req.params.id));
      res.json({ success: true, data: doc });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get(
  '/documents/:id/preview-url',
  requireRole(RoleName.CONTENT_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await getAdminPreviewUrl(String(req.params.id));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.delete(
  '/documents/:id',
  requireRole(RoleName.CONTENT_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await softDeleteDocument(req.user!.sub, String(req.params.id));
      res.json({ success: true, message: 'Document deleted' });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/categories',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(createCategorySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cat = await createCategory(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: cat });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.patch(
  '/categories/:id',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(updateCategorySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cat = await updateCategory(req.user!.sub, String(req.params.id), req.body);
      res.json({ success: true, data: cat });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get(
  '/plans',
  requireRole(RoleName.SUPPORT_ADMIN, RoleName.FINANCE_ADMIN, RoleName.CONTENT_ADMIN),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const plans = await listSubscriptionPlans();
      res.json({ success: true, data: plans });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get(
  '/users',
  requireRole(RoleName.SUPPORT_ADMIN, RoleName.FINANCE_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await listAdminUsers(req.query.q as string | undefined);
      res.json({ success: true, data: users });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/users/:id/subscription/activate',
  requireRole(RoleName.SUPPORT_ADMIN, RoleName.FINANCE_ADMIN),
  validateBody(activateUserPlanSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sub = await activateUserSubscription(
        req.user!.sub,
        String(req.params.id),
        req.body.planCode,
      );
      res.json({ success: true, data: sub });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/users/:id/subscription/deactivate',
  requireRole(RoleName.SUPPORT_ADMIN, RoleName.FINANCE_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await deactivateUserSubscription(req.user!.sub, String(req.params.id));
      res.json({ success: true, message: 'User subscription deactivated' });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/content/shloka',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(createDailyShlokaSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await upsertDailyShloka(req.user!.sub, req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/content/thought',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(createThoughtSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await createDevotionalThought(req.user!.sub, req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.get(
  '/content/festivals',
  requireRole(RoleName.CONTENT_ADMIN),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await listAdminFestivals();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/content/festival',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(createFestivalSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await createFestival(req.user!.sub, req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.delete(
  '/content/festival/:id',
  requireRole(RoleName.CONTENT_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await deleteFestival(req.user!.sub, String(req.params.id));
      res.json({ success: true, message: 'Festival deleted' });
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/audio',
  requireRole(RoleName.CONTENT_ADMIN),
  validateBody(createAudioTrackSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await createAudioTrack(req.user!.sub, req.body);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);
