import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma';

export async function getHomeDailyContent() {
  const now = new Date();
  // Shift to IST (UTC+5:30) so daily quote rotates at midnight India time
  const istNow = new Date(now.getTime() + 5.5 * 3600 * 1000);
  const istDayIndex = Math.floor(istNow.getTime() / 86400000);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const [todayShloka, allShlokas, todayThought, allThoughts, recentBooks, popularAudio] = await Promise.all([
    prisma.dailyShloka.findFirst({
      where: { displayDate: { gte: todayStart, lte: todayEnd } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.dailyShloka.findMany({
      orderBy: { displayDate: 'asc' },
      take: 30,
    }),
    prisma.devotionalContent.findFirst({
      where: { type: 'THOUGHT', isPublished: true, publishDate: { gte: todayStart, lte: todayEnd } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.devotionalContent.findMany({
      where: { type: 'THOUGHT', isPublished: true },
      orderBy: [{ publishDate: 'asc' }, { createdAt: 'asc' }],
      take: 30,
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

  const dailyShloka =
    todayShloka ?? (allShlokas.length > 0 ? allShlokas[istDayIndex % allShlokas.length] : null);
  const dailyThought =
    todayThought ?? (allThoughts.length > 0 ? allThoughts[istDayIndex % allThoughts.length] : null);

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

const DAILY_SHLOKA_POOL = [
  {
    sanskritText: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    meaningHi: 'तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं। फल की चिंता छोड़कर निष्काम भाव से कर्म करो।',
    meaningEn: 'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
    source: 'Shrimad Bhagavad Gita 2.47',
  },
  {
    sanskritText: 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय। सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥',
    meaningHi: 'आसक्ति त्यागकर सफलता और असफलता में समभाव से कर्म करो; यही समत्व ही योग कहलाता है।',
    meaningEn: 'Perform your duty equipoised, abandoning all attachment to success or failure. Such equanimity is Yoga.',
    source: 'Shrimad Bhagavad Gita 2.48',
  },
  {
    sanskritText: 'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत। अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥',
    meaningHi: 'जब-जब धर्म की हानि और अधर्म की वृद्धि होती है, तब-तब मैं धर्म की रक्षा के लिए प्रकट होता हूँ।',
    meaningEn: 'Whenever righteousness declines and unrighteousness rises, I manifest Myself to protect dharma.',
    source: 'Shrimad Bhagavad Gita 4.7',
  },
  {
    sanskritText: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्। आत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥',
    meaningHi: 'मनुष्य को स्वयं ही अपना उद्धार करना चाहिए, अपने आप को पतन में नहीं डालना चाहिए। मन ही मित्र और मन ही शत्रु है।',
    meaningEn: 'Elevate yourself through your own mind, never degrade yourself. The mind is both friend and enemy of the self.',
    source: 'Shrimad Bhagavad Gita 6.5',
  },
  {
    sanskritText: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति। तदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥',
    meaningHi: 'जो भक्त प्रेम और भक्ति से मुझे पत्र, पुष्प, फल या जल अर्पण करता है, उसे मैं प्रीतिपूर्वक स्वीकार करता हूँ।',
    meaningEn: 'Whoever offers Me with devotion a leaf, a flower, a fruit, or water, I lovingly accept that pure offering.',
    source: 'Shrimad Bhagavad Gita 9.26',
  },
  {
    sanskritText: 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते। तेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥',
    meaningHi: 'जो अनन्य भाव से मेरा स्मरण और उपासना करते हैं, उनका योगक्षेम (रक्षा और पोषण) मैं स्वयं वहन करता हूँ।',
    meaningEn: 'To those who worship Me with exclusive devotion, I personally carry what they lack and preserve what they have.',
    source: 'Shrimad Bhagavad Gita 9.22',
  },
  {
    sanskritText: 'मन्मना भव मद्भक्तो मद्याजी मां नमस्कुरु। मामेवैष्यसि सत्यं ते प्रतिजाने प्रियोऽसि मे॥',
    meaningHi: 'मुझमें मन लगाओ, मेरे भक्त बनो, मेरा पूजन व नमस्कार करो; तुम निश्चित ही मुझे प्राप्त करोगे।',
    meaningEn: 'Fix your mind on Me, be devoted to Me, bow to Me; surely you shall come to Me, for you are dear to Me.',
    source: 'Shrimad Bhagavad Gita 18.65',
  },
  {
    sanskritText: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं। भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    meaningHi: 'हम उस प्राणस्वरूप, दुखनाशक, तेजस्वी परमात्मा का ध्यान करते हैं, जो हमारी बुद्धि को सन्मार्ग पर प्रेरित करें।',
    meaningEn: 'We meditate upon the divine radiance of the Creator; may He illuminate our intellect toward truth.',
    source: 'Gayatri Mahamantra (Rigveda 3.62.10)',
  },
  {
    sanskritText: 'असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मा अमृतं गमय॥',
    meaningHi: 'हे प्रभु! हमें असत्य से सत्य की ओर, अंधकार से प्रकाश की ओर और मृत्यु से अमरता की ओर ले चलो।',
    meaningEn: 'Lead us from the unreal to the real, from darkness to light, and from mortality to immortality.',
    source: 'Brihadaranyaka Upanishad 1.3.28',
  },
  {
    sanskritText: 'बुद्धिबलं यशो धैर्यं निर्भयत्वमरोगता। अजाड्यं वाक्पटुत्वं च हनुमत्स्मरणाद्भवेत्॥',
    meaningHi: 'श्री हनुमान जी के स्मरण मात्र से बुद्धि, बल, यश, धैर्य, निर्भयता, आरोग्य और वाक्पटुता की प्राप्ति होती है।',
    meaningEn: 'Intellect, strength, fame, patience, fearlessness, health, and eloquence arise from remembering Shri Hanuman.',
    source: 'Hanuman Stuti',
  },
  {
    sanskritText: 'सत्येन धार्यते पृथ्वी सत्येन तपते रविः। सत्येन वाति वायुश्च सर्वं सत्ये प्रतिष्ठितम्॥',
    meaningHi: 'सत्य से ही पृथ्वी टिकी है, सत्य से ही सूर्य तपता है और वायु बहती है — सब कुछ सत्य पर ही प्रतिष्ठित है।',
    meaningEn: 'By truth the earth is upheld, by truth the sun shines, and by truth the winds blow; all rests on truth.',
    source: 'Chanakya Niti',
  },
  {
    sanskritText: 'विद्या ददाति विनयं विनयाद्याति पात्रताम्। पात्रत्वाद्धनमाप्नोति धनाद्धर्मं ततः सुखम्॥',
    meaningHi: 'विद्या से विनम्रता आती है, विनम्रता से पात्रता, पात्रता से धन, धन से धर्म और धर्म से सच्चा सुख प्राप्त होता है।',
    meaningEn: 'Knowledge gives humility; humility brings worthiness; worthiness brings wealth, righteousness, and peace.',
    source: 'Hitopadesha Subhashita',
  },
  {
    sanskritText: 'त्वमेव माता च पिता त्वमेव। त्वमेव बन्धुश्च सखा त्वमेव॥',
    meaningHi: 'हे प्रभु! आप ही मेरी माता हैं, आप ही पिता हैं, आप ही बंधु और आप ही सच्चे सखा हैं।',
    meaningEn: 'You alone are my Mother and Father; You alone are my kinsman, friend, knowledge, and everything.',
    source: 'Pandava Gita',
  },
  {
    sanskritText: 'उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः। न हि सुप्तस्य सिंहस्य प्रविशन्ति मुखे मृगाः॥',
    meaningHi: 'परिश्रम से ही कार्य सिद्ध होते हैं, केवल इच्छा करने से नहीं; सोते हुए सिंह के मुख में हिरण स्वयं नहीं आता।',
    meaningEn: 'Success comes through diligent effort, not mere wishes; a sleeping lion never catches its prey.',
    source: 'Panchatantra Subhashita',
  },
  {
    sanskritText: 'कायेन वाचा मनसेन्द्रियैर्वा बुद्ध्यात्मना वा प्रकृतेः स्वभावात्। करोमि यद्यत् सकलं परस्मै नारायणायेति समर्पयामि॥',
    meaningHi: 'शरीर, वाणी, मन, इंद्रियों या बुद्धि से मैं जो कुछ भी कर्म करता हूँ, वह सब श्री नारायण को समर्पित करता हूँ।',
    meaningEn: 'Whatever actions I perform with body, speech, mind, or intellect, I offer all of them unto Lord Narayana.',
    source: 'Shrimad Bhagavatam Samarpan',
  },
  {
    sanskritText: 'ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः। सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥',
    meaningHi: 'सभी सुखी हों, सभी रोगमुक्त रहें, सभी मंगलमय घटनाओं के साक्षी बनें और कोई भी दुख का भागी न हो।',
    meaningEn: 'May all beings be happy, may all be free from illness, may all see auspiciousness, and may none suffer.',
    source: 'Vedic Shanti Mantra',
  },
];

const DAILY_THOUGHT_POOL = [
  { title: 'आज का भक्ति विचार', body: 'प्रतिदिन १० मिनट शांत मन से भगवद्गीता या हनुमान चालीसा का पाठ करने से मन में धैर्य, स्पष्टता और सकारात्मक ऊर्जा आती है।' },
  { title: 'निष्काम कर्म का संदेश', body: 'अपने आज के कर्तव्य को पूरी ईमानदारी से करें और परिणाम ईश्वर पर छोड़ दें — यही तनाव-मुक्त जीवन का सूत्र है।' },
  { title: 'सच्ची प्रार्थना', body: 'प्रार्थना केवल कुछ मांगने का माध्यम नहीं, बल्कि ईश्वर के प्रति कृतज्ञता व्यक्त करने और मन को शांत करने का अवसर है।' },
  { title: 'वाणी की मधुरता', body: 'मीठे और सत्य वचन बोलना भी एक प्रकार की तपस्या है; इससे स्वयं का मन भी शांत रहता है और दूसरों को भी सुख मिलता है।' },
  { title: 'धैर्य और समय', body: 'जैसे बीज को वृक्ष बनने में समय लगता है, वैसे ही आपके अच्छे कर्मों का फल भी सही समय पर अवश्य मिलता है।' },
  { title: 'सत्संग का महत्व', body: 'अच्छे ग्रंथों का स्वाध्याय और सज्जनों का संग मन की नकारात्मकता को दूर कर सही दिशा दिखाता है।' },
  { title: 'क्षमा ही बल है', body: 'मन में क्रोध और द्वेष रखने से केवल अपनी शांति भंग होती है; क्षमा करना आत्मा को हल्का और मजबूत बनाता है।' },
  { title: 'प्रातः स्मरण', body: 'सुबह उठते ही ५ मिनट गहरी सांस लें, ईश्वर का स्मरण करें और दिन की शुरुआत एक सकारात्मक संकल्प के साथ करें।' },
  { title: 'सेवा और दान', body: 'अपनी क्षमता के अनुसार किसी जरूरतमंद की सहायता करना सबसे बड़ी पूजा और सच्चा पुण्य है।' },
  { title: 'मन का नियंत्रण', body: 'बाहरी परिस्थितियों को बदलना हमेशा हमारे हाथ में नहीं होता, पर अपने मन की प्रतिक्रिया को शांत रखना हमारे हाथ में है।' },
  { title: 'संतोष धन', body: 'जो प्राप्त है उसमें संतोष और जो लक्ष्य है उसके प्रति पुरुषार्थ — यही सुखी और सफल जीवन का संतुलन है।' },
  { title: 'भक्ति और विज्ञान', body: 'ध्यान और मंत्र जप न केवल आध्यात्मिक शांति देते हैं, बल्कि मन की एकाग्रता और निर्णय क्षमता को भी बढ़ाते हैं।' },
  { title: 'परिवार में प्रेम', body: 'घर के बड़ों का सम्मान और परिवार के साथ बिताया गया शांत समय जीवन की सबसे बड़ी शक्ति है।' },
  { title: 'निरंतर अभ्यास', body: 'छोटे-छोटे दैनिक नियम — जैसे प्रतिदिन १ श्लोक पढ़ना — धीरे-धीरे जीवन में बड़ा सकारात्मक परिवर्तन लाते हैं।' },
  { title: 'निडरता का आधार', body: 'जब आपका कर्म सत्य और धर्म पर आधारित होता है, तब मन स्वतः ही निर्भय और आत्मविश्वासी हो जाता है।' },
  { title: 'रात्रि समर्पण', body: 'सोने से पहले दिन भर की चिंताओं को ईश्वर के चरणों में अर्पित कर दें और शांत हृदय से विश्राम करें।' },
];

export async function ensureDailyQuotesPoolSeeded(): Promise<void> {
  const baseDateMs = Date.UTC(2025, 0, 1, 0, 0, 0);

  for (let i = 0; i < DAILY_SHLOKA_POOL.length; i++) {
    const item = DAILY_SHLOKA_POOL[i];
    const displayDate = new Date(baseDateMs + i * 86400000);
    const exists = await prisma.dailyShloka.findFirst({
      where: { OR: [{ displayDate }, { sanskritText: item.sanskritText }] },
    });
    if (!exists) {
      await prisma.dailyShloka.create({
        data: { ...item, displayDate },
      });
    }
  }

  for (let i = 0; i < DAILY_THOUGHT_POOL.length; i++) {
    const t = DAILY_THOUGHT_POOL[i];
    const exists = await prisma.devotionalContent.findFirst({
      where: { type: 'THOUGHT', title: t.title },
    });
    if (!exists) {
      await prisma.devotionalContent.create({
        data: {
          type: 'THOUGHT',
          title: t.title,
          body: t.body,
          language: 'Hindi',
          publishDate: new Date(baseDateMs + i * 86400000),
          isPublished: true,
        },
      });
    }
  }
}
