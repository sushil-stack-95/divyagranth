import { NextFunction, Request, Response, Router } from 'express';
import { prisma } from '../../config/prisma';
import { getHomeDailyContent, listFestivals } from './content.service';

export const contentRouter = Router();

const activeVisitors = new Map<string, number>();
let tableReady = false;

async function ensurePageViewTable() {
  if (tableReady) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS site_page_views (
      id TEXT PRIMARY KEY,
      total_views BIGINT NOT NULL DEFAULT 0,
      today_date TEXT NOT NULL,
      today_views BIGINT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  tableReady = true;
}

function getIstDateString(): string {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}

function countLiveUsers(visitorId?: string): number {
  const now = Date.now();
  if (visitorId && visitorId.trim()) {
    activeVisitors.set(visitorId.trim().slice(0, 64), now);
  }
  for (const [key, ts] of activeVisitors.entries()) {
    if (now - ts > 5 * 60 * 1000) {
      activeVisitors.delete(key);
    }
  }
  return Math.max(1, activeVisitors.size);
}

contentRouter.get('/page-view', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await ensurePageViewTable();
    const today = getIstDateString();
    const rows = await prisma.$queryRawUnsafe<
      Array<{ total_views: bigint; today_date: string; today_views: bigint }>
    >(`SELECT total_views, today_date, today_views FROM site_page_views WHERE id = 'global' LIMIT 1`);
    const row = rows[0];
    const totalViews = row ? Number(row.total_views) : 0;
    const todayViews = row && row.today_date === today ? Number(row.today_views) : 0;
    res.json({
      success: true,
      data: { totalViews, todayViews, liveUsers: countLiveUsers() },
    });
  } catch (err) {
    next(err);
  }
});

contentRouter.post('/page-view', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensurePageViewTable();
    const today = getIstDateString();
    const visitorId =
      typeof req.body?.visitorId === 'string' && req.body.visitorId.trim()
        ? req.body.visitorId.trim()
        : req.ip || 'anon';

    const rows = await prisma.$queryRawUnsafe<
      Array<{ total_views: bigint; today_views: bigint }>
    >(
      `
      INSERT INTO site_page_views (id, total_views, today_date, today_views, updated_at)
      VALUES ('global', 1, $1, 1, NOW())
      ON CONFLICT (id) DO UPDATE SET
        total_views = site_page_views.total_views + 1,
        today_views = CASE
          WHEN site_page_views.today_date = $1 THEN site_page_views.today_views + 1
          ELSE 1
        END,
        today_date = $1,
        updated_at = NOW()
      RETURNING total_views, today_views
      `,
      today,
    );

    const row = rows[0];
    res.json({
      success: true,
      data: {
        totalViews: row ? Number(row.total_views) : 1,
        todayViews: row ? Number(row.today_views) : 1,
        liveUsers: countLiveUsers(visitorId),
      },
    });
  } catch (err) {
    next(err);
  }
});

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
