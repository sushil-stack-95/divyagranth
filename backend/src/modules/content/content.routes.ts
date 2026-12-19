import { NextFunction, Request, Response, Router } from 'express';
import { getHomeDailyContent, listFestivals } from './content.service';

export const contentRouter = Router();

contentRouter.get('/home', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await getHomeDailyContent();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

contentRouter.get('/festivals', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listFestivals();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});
