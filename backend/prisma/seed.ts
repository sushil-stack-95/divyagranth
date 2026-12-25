import { AIRequestType, PrismaClient, RoleName } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'Aarti', slug: 'aarti', displayOrder: 1 },
  { name: 'Bhajan', slug: 'bhajan', displayOrder: 2 },
  { name: 'Hanuman Chalisa', slug: 'hanuman-chalisa', displayOrder: 3 },
  { name: 'Mantra', slug: 'mantra', displayOrder: 4 },
  { name: 'Stotra', slug: 'stotra', displayOrder: 5 },
  { name: 'Vrat Katha', slug: 'vrat-katha', displayOrder: 6 },
  { name: 'Festival & Pooja Vidhi', slug: 'festival-pooja-vidhi', displayOrder: 7 },
  { name: 'Daily Prayers', slug: 'daily-prayers', displayOrder: 8 },
  { name: 'Bhagavad Gita', slug: 'bhagavad-gita', displayOrder: 9 },
  { name: 'Spiritual Books', slug: 'spiritual-books', displayOrder: 10 },
  { name: 'Other Devotional Books', slug: 'other-devotional-books', displayOrder: 11 },
];

async function main() {
  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.devotionalCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, displayOrder: cat.displayOrder },
      create: cat,
    });
  }

  const adminEmail = 'admin@bhaktiapp.local';
  const passwordHash = await bcrypt.hash('Admin@123456', 12);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      profile: {
        create: {
          fullName: 'Super Admin',
          preferredLanguage: 'hi',
        },
      },
      roles: {
        create: [{ role: RoleName.SUPER_ADMIN }, { role: RoleName.USER }],
      },
      aiCreditWallet: {
        create: {
          explanationCredits: 100,
          imageCredits: 20,
          resetAt: nextMonth,
        },
      },
    },
  });

  const plans = [
    { code: 'TRIAL_7D', name: '7-Day Trial Pro', priceInr: 20, durationDays: 7, explanationAllowance: 25, imageAllowance: 2, dailyAiLimit: 8, maxPremiumPdfs: 3, isAdFree: false },
    { code: 'STARTER_30D', name: 'Starter Pack', priceInr: 50, durationDays: 30, explanationAllowance: 60, imageAllowance: 5, dailyAiLimit: 10, maxPremiumPdfs: 10, isAdFree: false },
    { code: 'MONTHLY', name: 'Monthly', priceInr: 99, durationDays: 30, explanationAllowance: 150, imageAllowance: 10, dailyAiLimit: 10, maxPremiumPdfs: -1, isAdFree: true },
    { code: 'QUARTERLY', name: '3 Months', priceInr: 249, durationDays: 90, explanationAllowance: 450, imageAllowance: 25, dailyAiLimit: 12, maxPremiumPdfs: -1, isAdFree: true },
    { code: 'YEARLY', name: 'Yearly', priceInr: 699, durationDays: 365, explanationAllowance: 1800, imageAllowance: 80, dailyAiLimit: 15, maxPremiumPdfs: -1, isAdFree: true },
    { code: 'UNLIMITED_MONTHLY', name: 'AI & Jyotish Pro', priceInr: 299, durationDays: 30, explanationAllowance: 600, imageAllowance: 40, dailyAiLimit: 25, maxPremiumPdfs: -1, isAdFree: true },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: plan,
      create: plan,
    });
  }

  const aiConfigs = [
    { requestType: AIRequestType.EXPLAIN, modelId: 'openai/gpt-4.1-mini', creditCost: 1, maxTokens: 1200 },
    { requestType: AIRequestType.SUMMARIZE, modelId: 'openai/gpt-4.1-mini', creditCost: 1, maxTokens: 1000 },
    { requestType: AIRequestType.TRANSLATE, modelId: 'openai/gpt-4.1-mini', creditCost: 1, maxTokens: 1000 },
    { requestType: AIRequestType.GENERATE_BACKGROUND, modelId: 'google/gemini-2.5-flash-image', creditCost: 1, maxTokens: 0 },
  ];

  for (const cfg of aiConfigs) {
    await prisma.aIModelConfig.upsert({
      where: { requestType: cfg.requestType },
      update: cfg,
      create: cfg,
    });
  }

  console.log(`Seed complete. Admin user: ${adminUser.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
