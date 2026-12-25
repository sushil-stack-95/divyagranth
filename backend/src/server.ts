import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import {
  ensureDailyQuotesPoolSeeded,
  ensureDemoUserSeeded,
  ensureUnlimitedPlanSeeded,
  ensureUpcomingFestivalsSeeded,
} from './modules/content/content.service';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`Bhakti Backend listening on http://localhost:${env.PORT}`);
  void ensureUpcomingFestivalsSeeded().catch((err) => {
    console.error('Failed to auto-seed 2027 festivals:', err);
  });
  void ensureDemoUserSeeded().catch((err) => {
    console.error('Failed to auto-seed demo user:', err);
  });
  void ensureUnlimitedPlanSeeded().catch((err) => {
    console.error('Failed to auto-seed unlimited plan:', err);
  });
  void ensureDailyQuotesPoolSeeded().catch((err) => {
    console.error('Failed to auto-seed daily quotes pool:', err);
  });
});

async function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
