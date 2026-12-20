import { prisma } from '../../config/prisma';

export async function getHomeDailyContent() {
  const now = new Date();
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const [dailyShloka, dailyThought, recentBooks, popularAudio] = await Promise.all([
    prisma.dailyShloka.findFirst({
      where: { displayDate: { lte: todayEnd } },
      orderBy: { displayDate: 'desc' },
    }),
    prisma.devotionalContent.findFirst({
      where: { type: 'THOUGHT', isPublished: true },
      orderBy: [{ publishDate: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.devotionalDocument.findMany({
      where: { status: 'PUBLISHED', deletedAt: null },
      orderBy: { publishedAt: 'desc' },
      take: 4,
      select: {
        id: true,
        title: true,
        language: true,
        accessType: true,
        category: { select: { name: true } },
      },
    }),
    prisma.bhajan.findMany({
      where: { isPublished: true, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 4,
      select: {
        id: true,
        title: true,
        artist: true,
        category: true,
        durationSec: true,
      },
    }),
  ]);

  const upcomingFestivals = await prisma.festival.findMany({
    where: { isActive: true, festivalDate: { gte: new Date(now.getTime() - 86400000) } },
    orderBy: { festivalDate: 'asc' },
    take: 5,
  });

  const festivals =
    upcomingFestivals.length > 0
      ? upcomingFestivals
      : await prisma.festival.findMany({
          where: { isActive: true },
          orderBy: { festivalDate: 'desc' },
          take: 5,
        });

  return {
    dailyShloka,
    dailyThought,
    festivals,
    recentBooks,
    popularAudio,
  };
}

export async function listFestivals() {
  return prisma.festival.findMany({
    where: { isActive: true },
    orderBy: { festivalDate: 'asc' },
  });
}
