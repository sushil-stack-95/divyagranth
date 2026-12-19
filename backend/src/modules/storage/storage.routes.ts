import { Router, Request, Response, NextFunction } from 'express';
import path from 'path';
import { readLocalFile, verifySignedViewToken } from '../../services/storage/storage.service';

export const storageRouter = Router();

const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
};

storageRouter.get('/signed/:token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = String(req.params.token);
    const storageKey = verifySignedViewToken(token);
    const { fullPath } = await readLocalFile(storageKey);
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? 'application/octet-stream';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.sendFile(fullPath);
  } catch (err) {
    next(err);
  }
});
