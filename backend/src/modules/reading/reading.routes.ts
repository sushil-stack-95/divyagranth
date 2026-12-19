import { NextFunction, Request, Response, Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import {
  createBookmarkSchema,
  createHighlightSchema,
  createNoteSchema,
  createPersonalBookSchema,
  createSessionSchema,
  updatePersonalBookProgressSchema,
} from './reading.schema';
import {
  addBookmark,
  addHighlight,
  addNote,
  createPersonalBook,
  deleteBookmark,
  deleteHighlight,
  deleteNote,
  getReadingProgress,
  listBookmarks,
  listHighlights,
  listNotes,
  recordReadingSession,
  updatePersonalBookProgress,
} from './reading.service';

export const readingRouter = Router();

readingRouter.use(authenticate);

readingRouter.post(
  '/sessions',
  validateBody(createSessionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await recordReadingSession(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: session });
    } catch (err) {
      next(err);
    }
  },
);

readingRouter.get('/progress', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const progress = await getReadingProgress(req.user!.sub);
    res.json({ success: true, data: progress });
  } catch (err) {
    next(err);
  }
});

readingRouter.post(
  '/personal-books',
  validateBody(createPersonalBookSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const book = await createPersonalBook(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: book });
    } catch (err) {
      next(err);
    }
  },
);

readingRouter.patch(
  '/personal-books/:id/progress',
  validateBody(updatePersonalBookProgressSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const book = await updatePersonalBookProgress(req.user!.sub, String(req.params.id), req.body);
      res.json({ success: true, data: book });
    } catch (err) {
      next(err);
    }
  },
);

readingRouter.post(
  '/bookmarks',
  validateBody(createBookmarkSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookmark = await addBookmark(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: bookmark });
    } catch (err) {
      next(err);
    }
  },
);

readingRouter.get('/bookmarks', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await listBookmarks(req.user!.sub, req.query.bookId as string | undefined);
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

readingRouter.delete('/bookmarks/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteBookmark(req.user!.sub, String(req.params.id));
    res.json({ success: true, message: 'Bookmark deleted' });
  } catch (err) {
    next(err);
  }
});

readingRouter.post(
  '/highlights',
  validateBody(createHighlightSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await addHighlight(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  },
);

readingRouter.get('/highlights', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await listHighlights(req.user!.sub, req.query.bookId as string | undefined);
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

readingRouter.delete('/highlights/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteHighlight(req.user!.sub, String(req.params.id));
    res.json({ success: true, message: 'Highlight deleted' });
  } catch (err) {
    next(err);
  }
});

readingRouter.post(
  '/notes',
  validateBody(createNoteSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await addNote(req.user!.sub, req.body);
      res.status(201).json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  },
);

readingRouter.get('/notes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const items = await listNotes(req.user!.sub, req.query.bookId as string | undefined);
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

readingRouter.delete('/notes/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteNote(req.user!.sub, String(req.params.id));
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
});
