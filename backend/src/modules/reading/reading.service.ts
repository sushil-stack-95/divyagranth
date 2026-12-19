import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';

export async function addBookmark(
  userId: string,
  data: { bookType: string; bookId: string; pageNumber: number; label?: string },
) {
  return prisma.bookmark.upsert({
    where: {
      userId_bookType_bookId_pageNumber: {
        userId,
        bookType: data.bookType,
        bookId: data.bookId,
        pageNumber: data.pageNumber,
      },
    },
    update: { label: data.label },
    create: { userId, ...data },
  });
}

export async function listBookmarks(userId: string, bookId?: string) {
  return prisma.bookmark.findMany({
    where: { userId, ...(bookId ? { bookId } : {}) },
    orderBy: [{ bookId: 'asc' }, { pageNumber: 'asc' }],
  });
}

export async function deleteBookmark(userId: string, id: string) {
  const deleted = await prisma.bookmark.deleteMany({ where: { id, userId } });
  if (deleted.count === 0) throw new NotFoundError('Bookmark not found');
}

export async function addHighlight(
  userId: string,
  data: { bookType: string; bookId: string; pageNumber: number; selectedText: string; color: string },
) {
  return prisma.highlight.create({ data: { userId, ...data } });
}

export async function listHighlights(userId: string, bookId?: string) {
  return prisma.highlight.findMany({
    where: { userId, ...(bookId ? { bookId } : {}) },
    orderBy: [{ pageNumber: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function deleteHighlight(userId: string, id: string) {
  const deleted = await prisma.highlight.deleteMany({ where: { id, userId } });
  if (deleted.count === 0) throw new NotFoundError('Highlight not found');
}

export async function addNote(
  userId: string,
  data: { bookType: string; bookId: string; pageNumber: number; content: string },
) {
  return prisma.readingNote.create({ data: { userId, ...data } });
}

export async function listNotes(userId: string, bookId?: string) {
  const notes = await prisma.readingNote.findMany({
    where: { userId, ...(bookId ? { bookId } : {}) },
    orderBy: [{ createdAt: 'desc' }, { pageNumber: 'asc' }],
  });

  if (notes.length === 0) return [];

  const adminIds = Array.from(new Set(notes.filter((n) => n.bookType === 'admin').map((n) => n.bookId)));
  const personalIds = Array.from(new Set(notes.filter((n) => n.bookType === 'personal').map((n) => n.bookId)));

  const [adminDocs, personalBooks] = await Promise.all([
    adminIds.length > 0
      ? prisma.devotionalDocument.findMany({
          where: { id: { in: adminIds } },
          select: { id: true, title: true },
        })
      : [],
    personalIds.length > 0
      ? prisma.userBook.findMany({
          where: { id: { in: personalIds } },
          select: { id: true, title: true },
        })
      : [],
  ]);

  const titleMap = new Map<string, string>();
  for (const d of adminDocs) titleMap.set(`admin:${d.id}`, d.title);
  for (const b of personalBooks) titleMap.set(`personal:${b.id}`, b.title);

  return notes.map((n) => ({
    ...n,
    bookTitle: titleMap.get(`${n.bookType}:${n.bookId}`) ?? 'Sacred Book',
  }));
}

export async function deleteNote(userId: string, id: string) {
  const deleted = await prisma.readingNote.deleteMany({ where: { id, userId } });
  if (deleted.count === 0) throw new NotFoundError('Note not found');
}

export async function recordReadingSession(
  userId: string,
  data: {
    bookType: string;
    bookId: string;
    durationSeconds: number;
    pagesRead: number;
    startedAt: string;
    endedAt: string;
  },
) {
  const session = await prisma.readingSession.create({
    data: {
      userId,
      bookType: data.bookType,
      bookId: data.bookId,
      durationSeconds: data.durationSeconds,
      pagesRead: data.pagesRead,
      startedAt: new Date(data.startedAt),
      endedAt: new Date(data.endedAt),
    },
  });

  // Update daily goal & streak
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minutesAdded = Math.max(1, Math.round(data.durationSeconds / 60));

  await prisma.dailyGoal.upsert({
    where: { userId_goalDate: { userId, goalDate: today } },
    update: { achievedMinutes: { increment: minutesAdded } },
    create: { userId, goalDate: today, targetMinutes: 15, achievedMinutes: minutesAdded },
  });

  // Update learning streak
  const existingStreak = await prisma.learningStreak.findUnique({ where: { userId } });
  const now = new Date();
  if (!existingStreak) {
    await prisma.learningStreak.create({
      data: { userId, currentStreak: 1, longestStreak: 1, lastActiveAt: now },
    });
  } else {
    const lastDate = existingStreak.lastActiveAt ? new Date(existingStreak.lastActiveAt) : null;
    if (lastDate) lastDate.setHours(0, 0, 0, 0);
    const diffDays = lastDate ? Math.round((today.getTime() - lastDate.getTime()) / 86400000) : 999;

    if (diffDays === 1) {
      const nextStreak = existingStreak.currentStreak + 1;
      await prisma.learningStreak.update({
        where: { userId },
        data: {
          currentStreak: nextStreak,
          longestStreak: Math.max(existingStreak.longestStreak, nextStreak),
          lastActiveAt: now,
        },
      });
    } else if (diffDays > 1) {
      await prisma.learningStreak.update({
        where: { userId },
        data: { currentStreak: 1, lastActiveAt: now },
      });
    } else {
      await prisma.learningStreak.update({
        where: { userId },
        data: { lastActiveAt: now },
      });
    }
  }

  return session;
}

export async function getReadingProgress(userId: string) {
  const [recentSessions, personalBooks, totalBookmarks] = await Promise.all([
    prisma.readingSession.findMany({
      where: { userId },
      orderBy: { endedAt: 'desc' },
      take: 20,
    }),
    prisma.userBook.findMany({
      where: { userId, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.bookmark.count({ where: { userId } }),
  ]);

  return {
    recentSessions,
    personalBooks,
    totalBookmarks,
  };
}

export async function createPersonalBook(
  userId: string,
  data: { title: string; localPath?: string; totalPages: number; currentPage: number },
) {
  return prisma.userBook.create({
    data: {
      userId,
      title: data.title,
      localPath: data.localPath,
      totalPages: data.totalPages,
      currentPage: data.currentPage,
      lastReadAt: new Date(),
    },
  });
}

export async function updatePersonalBookProgress(
  userId: string,
  id: string,
  data: { currentPage: number; totalPages?: number },
) {
  const existing = await prisma.userBook.findFirst({ where: { id, userId, deletedAt: null } });
  if (!existing) throw new NotFoundError('Personal book not found');

  return prisma.userBook.update({
    where: { id },
    data: {
      currentPage: data.currentPage,
      ...(data.totalPages !== undefined ? { totalPages: data.totalPages } : {}),
      lastReadAt: new Date(),
    },
  });
}
