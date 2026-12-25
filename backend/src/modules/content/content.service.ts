import bcrypt from 'bcryptjs';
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

const DEFAULT_2027_FESTIVALS = [
  {
    name: 'मकर संक्रांति एवं सूर्य उपासना',
    description: 'सूर्य देव के उत्तरायण होने का पावन पर्व, तिल-गुड़ दान और पवित्र स्नान।',
    festivalDate: new Date('2027-01-14T00:00:00.000Z'),
    poojaVidhi: 'प्रातः सूर्य को अर्घ्य दें, आदित्य हृदय स्तोत्र का पाठ और तिल का दान करें।',
  },
  {
    name: 'बसंत पंचमी एवं सरस्वती पूजन',
    description: 'विद्या, बुद्धि और संगीत की देवी माँ सरस्वती के प्राकट्य का पावन दिवस।',
    festivalDate: new Date('2027-02-11T00:00:00.000Z'),
    poojaVidhi: 'पीले वस्त्र धारण कर माँ सरस्वती को पीले पुष्प अर्पित करें और वंदना करें।',
  },
  {
    name: 'महाशिवरात्रि व्रत एवं रात्रि जागरण',
    description: 'भगवान शिव और माता पार्वती के पावन विवाह एवं आराधना की महा रात्रि।',
    festivalDate: new Date('2027-03-06T00:00:00.000Z'),
    poojaVidhi: 'शिवलिंग पर गंगाजल, दूध, बेलपत्र अर्पित करें और ॐ नमः शिवाय का जप करें।',
  },
  {
    name: 'होलिका दहन एवं रंगोत्सव (होली)',
    description: 'असत्य पर सत्य की विजय और प्रह्लाद की अटल भक्ति का पावन पर्व।',
    festivalDate: new Date('2027-03-22T00:00:00.000Z'),
    poojaVidhi: 'संध्या काल में होलिका पूजन कर परिवार के कल्याण की प्रार्थना करें।',
  },
  {
    name: 'चैत्र नवरात्रि एवं हिन्दू नववर्ष',
    description: 'माँ दुर्गा के नौ रूपों की आराधना एवं विक्रम संवत नववर्ष का शुभारंभ।',
    festivalDate: new Date('2027-04-07T00:00:00.000Z'),
    poojaVidhi: 'कलश स्थापना कर दुर्गा सप्तशती और देवी आरती का पाठ करें।',
  },
  {
    name: 'श्री राम नवमी महापर्व',
    description: 'मर्यादा पुरुषोत्तम भगवान श्रीराम के पावन जन्मोत्सव का महापर्व।',
    festivalDate: new Date('2027-04-15T00:00:00.000Z'),
    poojaVidhi: 'मध्याह्न में श्रीराम स्तुति, रामायण पाठ और तुलसी अर्पण करें।',
  },
  {
    name: 'श्री हनुमान जन्मोत्सव',
    description: 'संकटमोचन श्री हनुमान जी के प्राकट्य दिवस पर सुंदरकांड और चालीसा पाठ।',
    festivalDate: new Date('2027-04-21T00:00:00.000Z'),
    poojaVidhi: 'सिंदूर, चमेली का तेल अर्पित कर श्री हनुमान चालीसा का पाठ करें।',
  },
  {
    name: 'अक्षय तृतीया एवं परशुराम जयंती',
    description: 'अक्षय पुण्य देने वाला स्वयंसिद्ध मुहूर्त और दान-पुण्य का पावन दिवस।',
    festivalDate: new Date('2027-05-09T00:00:00.000Z'),
    poojaVidhi: 'भगवान विष्णु और माँ लक्ष्मी का पूजन कर जल एवं अन्न का दान करें।',
  },
  {
    name: 'गुरु पूर्णिमा एवं व्यास पूजन',
    description: 'महर्षि वेदव्यास जयंती और सद्गुरु के प्रति कृतज्ञता व्यक्त करने का दिवस।',
    festivalDate: new Date('2027-07-18T00:00:00.000Z'),
    poojaVidhi: 'गुरु मंत्र का स्मरण करें और गुरु स्तोत्र का पाठ करें।',
  },
  {
    name: 'श्री कृष्ण जन्माष्टमी',
    description: 'भगवान श्रीकृष्ण के पावन जन्मोत्सव एवं भक्ति जागरण का महापर्व।',
    festivalDate: new Date('2027-08-25T00:00:00.000Z'),
    poojaVidhi: 'मध्यरात्रि में बाल गोपाल का पंचामृत अभिषेक और भगवद्गीता पाठ करें।',
  },
  {
    name: 'श्री गणेश चतुर्थी महापर्व',
    description: 'विघ्नहर्ता भगवान श्री गणेश के आगमन एवं पूजन का पावन उत्सव।',
    festivalDate: new Date('2027-09-04T00:00:00.000Z'),
    poojaVidhi: 'दूर्वा, मोदक अर्पित कर श्री गणेश आरती एवं संकटनाशन स्तोत्र पढ़ें।',
  },
  {
    name: 'शारदीय नवरात्रि एवं विजयादशमी',
    description: 'शक्ति उपासना के नौ पावन दिवस और धर्म की विजय का महापर्व।',
    festivalDate: new Date('2027-10-01T00:00:00.000Z'),
    poojaVidhi: 'प्रातः-सायं माँ अम्बे की आरती और देवी कवच का पाठ करें।',
  },
  {
    name: 'दीपावली एवं श्री महालक्ष्मी पूजन',
    description: 'अंधकार पर प्रकाश की विजय और सुख-समृद्धि का महापर्व।',
    festivalDate: new Date('2027-10-29T00:00:00.000Z'),
    poojaVidhi: 'प्रदोष काल में श्री गणेश, माँ लक्ष्मी एवं कुबेर जी का विधिवत पूजन करें।',
  },
  {
    name: 'गीता जयंती एवं मोक्षदा एकादशी',
    description: 'श्रीमद्भगवद्गीता के दिव्य उपदेश के प्राकट्य का पावन दिवस।',
    festivalDate: new Date('2027-12-10T00:00:00.000Z'),
    poojaVidhi: 'श्रीमद्भगवद्गीता के प्रमुख अध्यायों का पाठ और श्रीहरि संकीर्तन करें।',
  },
];

export async function ensureUpcomingFestivalsSeeded(): Promise<void> {
  const count2027 = await prisma.festival.count({
    where: { festivalDate: { gte: new Date('2027-01-01T00:00:00.000Z') } },
  });
  if (count2027 > 0) return;

  for (const fest of DEFAULT_2027_FESTIVALS) {
    const exists = await prisma.festival.findFirst({ where: { name: fest.name } });
    if (!exists) {
      await prisma.festival.create({
        data: { ...fest, isActive: true },
      });
    }
  }
}

export async function ensureDemoUserSeeded(): Promise<void> {
  const demoEmail = 'demo@bhaktiapp.local';
  const existing = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (existing) return;

  const passwordHash = await bcrypt.hash('Demo@123456', 12);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await prisma.user.create({
    data: {
      email: demoEmail,
      passwordHash,
      profile: {
        create: {
          fullName: 'Demo Devotee',
          preferredLanguage: 'hi',
        },
      },
      roles: {
        create: [{ role: 'USER' }],
      },
      aiCreditWallet: {
        create: {
          explanationCredits: 25,
          imageCredits: 5,
          resetAt: nextMonth,
        },
      },
    },
  });
}

export async function ensureUnlimitedPlanSeeded(): Promise<void> {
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
      update: { ...plan, isActive: true },
      create: { ...plan, isActive: true },
    });
  }
}
