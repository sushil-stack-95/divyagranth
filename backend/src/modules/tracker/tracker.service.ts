import { prisma } from '../../config/prisma';

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function getTrackerSummary(userId: string) {
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

  const [todayGoal, streak, monthlySessions] = await Promise.all([
    prisma.dailyGoal.findUnique({ where: { userId_goalDate: { userId, goalDate: today } } }),
    prisma.learningStreak.findUnique({ where: { userId } }),
    prisma.readingSession.findMany({
      where: { userId, startedAt: { gte: thirtyDaysAgo } },
      orderBy: { startedAt: 'asc' },
    }),
  ]);

  const weeklyMap = new Map<string, { readingMinutes: number; listeningMinutes: number; pagesRead: number }>();
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    const key = toLocalDateKey(d);
    weeklyMap.set(key, { readingMinutes: 0, listeningMinutes: 0, pagesRead: 0 });
  }

  let monthlyReadingSec = 0;
  let monthlyListeningSec = 0;
  let monthlyPages = 0;
  let todayReadingSec = 0;
  let todayListeningSec = 0;
  const todayKey = toLocalDateKey(today);

  for (const s of monthlySessions) {
    const isAudio = s.bookType === 'audio';
    if (isAudio) monthlyListeningSec += s.durationSeconds;
    else monthlyReadingSec += s.durationSeconds;
    monthlyPages += s.pagesRead;

    const dayKey = toLocalDateKey(new Date(s.startedAt));
    if (dayKey === todayKey) {
      if (isAudio) todayListeningSec += s.durationSeconds;
      else todayReadingSec += s.durationSeconds;
    }

    const bucket = weeklyMap.get(dayKey);
    if (bucket) {
      if (isAudio) bucket.listeningMinutes += Math.round(s.durationSeconds / 60);
      else bucket.readingMinutes += Math.round(s.durationSeconds / 60);
      bucket.pagesRead += s.pagesRead;
    }
  }

  return {
    today: {
      readingMinutes: Math.round(todayReadingSec / 60),
      listeningMinutes: Math.round(todayListeningSec / 60),
      targetMinutes: todayGoal?.targetMinutes ?? 15,
      achievedMinutes: todayGoal?.achievedMinutes ?? 0,
    },
    streak: {
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      lastActiveAt: streak?.lastActiveAt ?? null,
    },
    weekly: Array.from(weeklyMap.entries()).map(([date, stats]) => ({ date, ...stats })),
    monthly: {
      readingMinutes: Math.round(monthlyReadingSec / 60),
      listeningMinutes: Math.round(monthlyListeningSec / 60),
      pagesRead: monthlyPages,
      sessionsCount: monthlySessions.length,
    },
  };
}

export async function updateDailyGoalTarget(userId: string, targetMinutes: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return prisma.dailyGoal.upsert({
    where: { userId_goalDate: { userId, goalDate: today } },
    update: { targetMinutes },
    create: { userId, goalDate: today, targetMinutes, achievedMinutes: 0 },
  });
}

export async function recordListeningSession(
  userId: string,
  data: { bhajanId: string; durationSeconds: number; startedAt: string; endedAt: string },
) {
  const session = await prisma.readingSession.create({
    data: {
      userId,
      bookType: 'audio',
      bookId: data.bhajanId,
      durationSeconds: data.durationSeconds,
      pagesRead: 0,
      startedAt: new Date(data.startedAt),
      endedAt: new Date(data.endedAt),
    },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minutesAdded = Math.max(1, Math.round(data.durationSeconds / 60));

  await prisma.dailyGoal.upsert({
    where: { userId_goalDate: { userId, goalDate: today } },
    update: { achievedMinutes: { increment: minutesAdded } },
    create: { userId, goalDate: today, targetMinutes: 15, achievedMinutes: minutesAdded },
  });

  return session;
}
