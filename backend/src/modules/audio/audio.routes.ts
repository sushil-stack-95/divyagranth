import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, optionalAuthenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  addTrackToPlaylist,
  createPlaylist,
  getAudioStreamUrl,
  listAudioTracks,
  listFavorites,
  listPlaylists,
  toggleFavorite,
} from './audio.service';

export const audioRouter = Router();

audioRouter.get('/bhajans', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await listAudioTracks({
      category: (req.query.category as string) || undefined,
      language: (req.query.language as string) || undefined,
      q: (req.query.q as string) || undefined,
    });
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

audioRouter.get('/aarti', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await listAudioTracks({
      category: 'Aarti',
      language: (req.query.language as string) || undefined,
      q: (req.query.q as string) || undefined,
    });
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

audioRouter.get(
  '/tracks/:id/stream-url',
  optionalAuthenticate,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await getAudioStreamUrl(String(req.params.id), req.user);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

audioRouter.get('/playlists', optionalAuthenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listPlaylists(req.user?.sub);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

audioRouter.post(
  '/playlists',
  authenticate,
  validateBody(z.object({ name: z.string().min(1).max(100) })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playlist = await createPlaylist(req.user!.sub, req.body.name);
      res.status(201).json({ success: true, data: playlist });
    } catch (err) {
      next(err);
    }
  },
);

audioRouter.post(
  '/playlists/:id/items',
  authenticate,
  validateBody(z.object({ bhajanId: z.string().uuid() })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await addTrackToPlaylist(
        req.user!.sub,
        String(req.params.id),
        req.body.bhajanId,
      );
      res.status(201).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  },
);

audioRouter.get('/favorites', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await listFavorites(req.user!.sub);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

audioRouter.post('/favorites/:bhajanId', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await toggleFavorite(req.user!.sub, String(req.params.bhajanId));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});
