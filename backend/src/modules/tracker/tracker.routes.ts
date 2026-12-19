import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  getTrackerSummary,
  recordListeningSession,
  updateDailyGoalTarget,
} from './tracker.service';

export const trackerRouter = Router();
trackerRouter.use(authenticate);

const goalSchema = z.object({
  targetMinutes: z.coerce.number().int().min(5).max(300),
});

const listeningSchema = z.object({
  bhajanId: z.string().min(1),
  durationSeconds: z.coerce.number().int().min(1).max(86400),
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime(),
});

trackerRouter.get('/summary', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const summary = await getTrackerSummary(req.user!.sub);
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

trackerRouter.patch(
  '/goal',
  validateBody(goalSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const goal = await updateDailyGoalTarget(req.user!.sub, req.body.targetMinutes);
      res.json({ success: true, data: goal });
    } catch (err) {
      next(err);
    }
  },
);

trackerRouter.post(
  '/listening',
  validateBody(listeningSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await recordListeningSession(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: session });
    } catch (err) {
      next(err);
    }
  },
);
