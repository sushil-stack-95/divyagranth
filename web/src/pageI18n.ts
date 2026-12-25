import type { AppLanguage } from './i18n';

export interface PageCopy {
  jyotish: {
    title: string;
    subtitle: string;
    tabBirthChart: string;
    tabPalm: string;
    tabCombined: string;
    tabRashifal: string;
    tab3d: string;
    enterBirthDetails: string;
    yourName: string;
    dateOfBirth: string;
    timeUnknown: string;
    timeOfBirth: string;
    quickSelectCity: string;
    fullBirthPlace: string;
    birthPlaceHint: string;
    calculateBtn: string;
    calculatingBtn: string;
    emptyChartPrompt: string;
  };
  rashifal: {
    backBtn: string;
    todayTitle: string;
    weeklyTitle: string;
    luckyColor: string;
    luckyNumber: string;
    mantraTitle: string;
    shareBtn: string;
    loading: string;
  };
  quoteStudio: {
    title: string;
    downloadPng: string;
    shareQuoteLink: string;
    formatLabel: string;
    themeLabel: string;
    typographyLabel: string;
    aiBgTitle: string;
    generateBgBtn: string;
  };
  bhajan: {
    title: string;
    searchPlaceholder: string;
    all: string;
    aarti: string;
    bhajan: string;
    mantra: string;
    playAudio: string;
    pauseAudio: string;
  };
  premium: {
    title: string;
    subtitle: string;
    welcomeBadge: string;
    claimOffer: string;
    choosePlan: string;
  };
  tracker: {
    title: string;
    signInDesc: string;
    signInBtn: string;
    streakLabel: string;
    pagesLabel: string;
    minutesLabel: string;
  };
  notes: {
    title: string;
    subtitle: string;
    refreshBtn: string;
    downloadBtn: string;
    signInPrompt: string;
    emptyPrompt: string;
  };
}

const EN_COPY: PageCopy = {
  jyotish: {
    title: '🔮 Jyotish & Hast Rekha (Vedic Astrology + AI Palm)',
    subtitle: 'Lahiri Ayanamsa Birth Chart • AI Palm Reading • Combined Present & Future Guidance',
    tabBirthChart: '🪐 1. DOB Birth Chart (Free)',
    tabPalm: '✋ 2. AI Palm Reading (Hast Rekha)',
    tabCombined: '📜 3. Combined Report & AI Chat',
    tabRashifal: '✨ Daily Rashifal',
    tab3d: '🌍 3D Navagraha & Earth',
    enterBirthDetails: 'Enter Birth Details',
    yourName: 'Your Name',
    dateOfBirth: 'Date of Birth',
    timeUnknown: 'Time yaad nahi hai (Use Moon Sign / Chandra Lagna)',
    timeOfBirth: 'Time of Birth',
    quickSelectCity: 'Quick Select Indian City',
    fullBirthPlace: 'Full Birth Place (Village, City, State, Country)',
    birthPlaceHint: 'Hint: Enter Village / Town, City / District, State, Country for accurate Lagna coordinates.',
    calculateBtn: 'Calculate Birth Chart (Free)',
    calculatingBtn: 'Calculating...',
    emptyChartPrompt:
      'Enter your DOB & Place to compute your deterministic Vedic Rashi, Lagna, Nakshatra, and Current Mahadasha (Lahiri Ayanamsa).',
  },
  rashifal: {
    backBtn: '← Back to Jyotish',
    todayTitle: "Today's Rashifal",
    weeklyTitle: 'Next 7 Days Rashifal',
    luckyColor: 'Lucky Color',
    luckyNumber: 'Lucky Number',
    mantraTitle: 'Vedic Mantra & Remedy',
    shareBtn: '🔗 Share Rashifal',
    loading: 'Loading Rashifal...',
  },
  quoteStudio: {
    title: 'AI Quote Image Studio',
    downloadPng: 'Download PNG',
    shareQuoteLink: 'Share Quote + Link',
    formatLabel: 'Format',
    themeLabel: 'Theme',
    typographyLabel: 'Typography',
    aiBgTitle: 'AI Background Generator',
    generateBgBtn: 'Generate AI Background',
  },
  bhajan: {
    title: 'Bhajan & Aarti Audio',
    searchPlaceholder: 'Search Bhajan, Aarti, Mantra...',
    all: 'All',
    aarti: 'Aarti',
    bhajan: 'Bhajan',
    mantra: 'Mantra',
    playAudio: '▶ Play Audio',
    pauseAudio: '⏸ Pause',
  },
  premium: {
    title: 'Bhakti Premium Plans',
    subtitle: 'Unlock AI Shloka Explanations, Vedic Jyotish Credits, Quote Studio & Ad-Free Reading.',
    welcomeBadge: 'WELCOME OFFER',
    claimOffer: 'Claim Offer',
    choosePlan: 'Select Plan',
  },
  tracker: {
    title: 'Learning Tracker',
    signInDesc: 'Sign in to track your daily reading streak, pages read, and sadhana consistency.',
    signInBtn: 'Sign In to View Progress',
    streakLabel: 'Current Streak',
    pagesLabel: 'Pages Read',
    minutesLabel: 'Minutes Spent',
  },
  notes: {
    title: '📝 My Notes (All Granths)',
    subtitle: 'All your saved text & voice-transcribed notes across every sacred book.',
    refreshBtn: '↻ Refresh',
    downloadBtn: '⬇ Download All Notes (.txt)',
    signInPrompt: 'Please Sign In to view and download your saved reading notes.',
    emptyPrompt: 'No notes saved yet. Open any Granth PDF and add your first note!',
  },
};

const HI_COPY: PageCopy = {
  jyotish: {
    title: '🔮 ज्योतिष एवं हस्तरेखा (वैदिक कुंडली + AI पाम रीडिंग)',
    subtitle: 'लाहिड़ी अयनांश जन्म कुंडली • AI हस्तरेखा • वर्तमान और भविष्य मार्गदर्शन',
    tabBirthChart: '🪐 1. जन्म कुंडली (निःशुल्क)',
    tabPalm: '✋ 2. AI हस्तरेखा',
    tabCombined: '📜 3. संयुक्त रिपोर्ट और AI चैट',
    tabRashifal: '✨ दैनिक राशिफल',
    tab3d: '🌍 3D नवग्रह और पृथ्वी',
    enterBirthDetails: 'जन्म विवरण दर्ज करें',
    yourName: 'आपका नाम',
    dateOfBirth: 'जन्म तिथि',
    timeUnknown: 'जन्म समय याद नहीं है (चंद्र लग्न का उपयोग करें)',
    timeOfBirth: 'जन्म समय',
    quickSelectCity: 'भारतीय शहर चुनें',
    fullBirthPlace: 'पूरा जन्म स्थान (गाँव, शहर, राज्य, देश)',
    birthPlaceHint: 'संकेत: सटीक लग्न के लिए गाँव / शहर / जिला / राज्य / देश लिखें।',
    calculateBtn: 'जन्म कुंडली बनाएं (निःशुल्क)',
    calculatingBtn: 'गणना हो रही है...',
    emptyChartPrompt:
      'अपनी वैदिक राशि, लग्न, नक्षत्र और वर्तमान महादशा जानने के लिए जन्म तिथि और स्थान दर्ज करें।',
  },
  rashifal: {
    backBtn: '← ज्योतिष पर वापस जाएं',
    todayTitle: 'आज का राशिफल',
    weeklyTitle: 'अगले 7 दिनों का राशिफल',
    luckyColor: 'शुभ रंग',
    luckyNumber: 'शुभ अंक',
    mantraTitle: 'वैदिक मंत्र एवं उपाय',
    shareBtn: '🔗 राशिफल शेयर करें',
    loading: 'राशिफल लोड हो रहा है...',
  },
  quoteStudio: {
    title: 'AI कोट इमेज स्टूडियो',
    downloadPng: 'PNG डाउनलोड करें',
    shareQuoteLink: 'कोट + लिंक शेयर करें',
    formatLabel: 'आकार (Format)',
    themeLabel: 'थीम (Theme)',
    typographyLabel: 'फ़ॉन्ट शैली',
    aiBgTitle: 'AI बैकग्राउंड जनरेटर',
    generateBgBtn: 'AI बैकग्राउंड बनाएं',
  },
  bhajan: {
    title: 'भजन एवं आरती ऑडियो',
    searchPlaceholder: 'भजन, आरती, मंत्र खोजें...',
    all: 'सभी',
    aarti: 'आरती',
    bhajan: 'भजन',
    mantra: 'मंत्र',
    playAudio: '▶ ऑडियो चलाएं',
    pauseAudio: '⏸ रोकें',
  },
  premium: {
    title: 'भक्ति प्रीमियम प्लान्स',
    subtitle: 'AI श्लोक व्याख्या, वैदिक ज्योतिष क्रेडिट्स, कोट स्टूडियो और विज्ञापन-मुक्त पठन अनलॉक करें।',
    welcomeBadge: 'वेलकम ऑफर',
    claimOffer: 'ऑफर प्राप्त करें',
    choosePlan: 'प्लान चुनें',
  },
  tracker: {
    title: 'साधना और पठन ट्रैकर',
    signInDesc: 'अपनी दैनिक पठन स्ट्रीक, पढ़े गए पृष्ठ और साधना प्रगति देखने के लिए लॉगिन करें।',
    signInBtn: 'प्रगति देखने के लिए लॉगिन करें',
    streakLabel: 'वर्तमान स्ट्रीक',
    pagesLabel: 'पढ़े गए पृष्ठ',
    minutesLabel: 'कुल मिनट',
  },
  notes: {
    title: '📝 मेरे नोट्स (सभी ग्रंथ)',
    subtitle: 'सभी ग्रंथों में सहेजे गए आपके टेक्स्ट और वॉइस नोट्स।',
    refreshBtn: '↻ रीफ्रेश',
    downloadBtn: '⬇ सभी नोट्स डाउनलोड (.txt)',
    signInPrompt: 'अपने सहेजे गए नोट्स देखने और डाउनलोड करने के लिए कृपया लॉगिन करें।',
    emptyPrompt: 'अभी कोई नोट सहेजा नहीं गया है। कोई भी ग्रंथ खोलें और पहला नोट जोड़ें!',
  },
};

const MR_COPY: PageCopy = {
  ...HI_COPY,
  jyotish: {
    ...HI_COPY.jyotish,
    title: '🔮 ज्योतिष आणि हस्तरेषा (वैदिक कुंडली + AI पाम रीडिंग)',
    enterBirthDetails: 'जन्म तपशील भरा',
    yourName: 'तुमचे नाव',
    dateOfBirth: 'जन्म तारीख',
    timeOfBirth: 'जन्म वेळ',
    calculateBtn: 'जन्म कुंडली काढा (मोफत)',
  },
  rashifal: {
    ...HI_COPY.rashifal,
    backBtn: '← ज्योतिषकडे परत जा',
    todayTitle: 'आजचे राशीभविष्य',
    weeklyTitle: 'पुढील ७ दिवसांचे राशीभविष्य',
    luckyColor: 'शुभ रंग',
    luckyNumber: 'शुभ अंक',
    shareBtn: '🔗 राशीभविष्य शेअर करा',
  },
  quoteStudio: {
    ...HI_COPY.quoteStudio,
    title: 'AI सुविचार इमेज स्टुडिओ',
    downloadPng: 'PNG डाउनलोड करा',
    shareQuoteLink: 'सुविचार + लिंक शेअर करा',
  },
  bhajan: {
    ...HI_COPY.bhajan,
    title: 'भजन आणि आरती ऑडिओ',
    all: 'सर्व',
    playAudio: '▶ ऑडिओ चालवा',
  },
  premium: {
    ...HI_COPY.premium,
    title: 'भक्ती प्रीमियम प्लॅन्स',
    claimOffer: 'ऑफर मिळवा',
  },
  tracker: {
    ...HI_COPY.tracker,
    title: 'साधना ट्रॅकर',
    signInBtn: 'प्रगती पाहण्यासाठी लॉगिन करा',
  },
  notes: {
    ...HI_COPY.notes,
    title: '📝 माझ्या नोंदी (सर्व ग्रंथ)',
    refreshBtn: '↻ रीफ्रेश',
    downloadBtn: '⬇ सर्व नोंदी डाउनलोड (.txt)',
  },
};

const GU_COPY: PageCopy = {
  ...HI_COPY,
  jyotish: {
    ...HI_COPY.jyotish,
    title: '🔮 જ્યોતિષ અને હસ્તરેખા (વૈદિક કુંડળી + AI પામ રીડિંગ)',
    subtitle: 'લાહિરી અયનાંશ જન્મ કુંડળી • AI હસ્તરેખા • વર્તમાન અને ભવિષ્ય માર્ગદર્શન',
    tabBirthChart: '🪐 ૧. જન્મ કુંડળી (મફત)',
    tabPalm: '✋ ૨. AI હસ્તરેખા',
    tabCombined: '📜 ૩. સંયુક્ત રિપોર્ટ અને AI ચેટ',
    tabRashifal: '✨ દૈનિક રાશિફળ',
    tab3d: '🌍 3D નવગ્રહ અને પૃથ્વી',
    enterBirthDetails: 'જન્મ વિગતો દાખલ કરો',
    yourName: 'તમારું નામ',
    dateOfBirth: 'જન્મ તારીખ',
    timeOfBirth: 'જન્મ સમય',
    quickSelectCity: 'ભારતીય શહેર પસંદ કરો',
    fullBirthPlace: 'સંપૂર્ણ જન્મ સ્થળ (ગામ, શહેર, રાજ્ય, દેશ)',
    calculateBtn: 'જન્મ કુંડળી બનાવો (મફત)',
  },
  rashifal: {
    ...HI_COPY.rashifal,
    backBtn: '← જ્યોતિષ પર પાછા જાઓ',
    todayTitle: 'આજનું રાશિફળ',
    weeklyTitle: 'આગામી ૭ દિવસનું રાશિફળ',
    luckyColor: 'શુભ રંગ',
    luckyNumber: 'શુભ અંક',
    shareBtn: '🔗 રાશિફળ શેર કરો',
  },
  quoteStudio: {
    ...HI_COPY.quoteStudio,
    title: 'AI ક્વોટ ઇમેજ સ્ટુડિયો',
    downloadPng: 'PNG ડાઉનલોડ કરો',
    shareQuoteLink: 'ક્વોટ + લિંક શેર કરો',
  },
  bhajan: {
    ...HI_COPY.bhajan,
    title: 'ભજન અને આરતી ઑડિયો',
    all: 'બધું',
    aarti: 'આરતી',
    bhajan: 'ભજન',
    mantra: 'મંત્ર',
    playAudio: '▶ ઑડિયો ચલાવો',
  },
  premium: {
    ...HI_COPY.premium,
    title: 'ભક્તિ પ્રીમિયમ પ્લાન્સ',
    claimOffer: 'ઓફર મેળવો',
  },
  tracker: {
    ...HI_COPY.tracker,
    title: 'સાધના ટ્રેકર',
    signInBtn: 'પ્રગતિ જોવા માટે લૉગિન કરો',
  },
  notes: {
    ...HI_COPY.notes,
    title: '📝 મારી નોંધો (બધા ગ્રંથ)',
    refreshBtn: '↻ રિફ્રેશ',
    downloadBtn: '⬇ બધી નોંધો ડાઉનલોડ (.txt)',
  },
};

const TA_COPY: PageCopy = {
  ...EN_COPY,
  jyotish: {
    ...EN_COPY.jyotish,
    title: '🔮 ஜோதிடம் & ஹஸ்த ரேகை (வேத ஜோதிடம் + AI)',
    tabBirthChart: '🪐 1. பிறப்பு ஜாதகம் (இலவசம்)',
    tabPalm: '✋ 2. AI கை ரேகை',
    tabRashifal: '✨ இன்றைய ராசிபலன்',
    tab3d: '🌍 3D நவக்கிரகம் & பூமி',
    enterBirthDetails: 'பிறப்பு விவரங்களை உள்ளிடவும்',
    calculateBtn: 'ஜாதகம் கணக்கிடு (இலவசம்)',
  },
  rashifal: {
    ...EN_COPY.rashifal,
    backBtn: '← ஜோதிடத்திற்கு திரும்பு',
    todayTitle: 'இன்றைய ராசிபலன்',
    weeklyTitle: 'அடுத்த 7 நாட்கள் ராசிபலன்',
    shareBtn: '🔗 ராசிபலன் பகிர்',
  },
  quoteStudio: {
    ...EN_COPY.quoteStudio,
    title: 'AI வாசக பட ஸ்டுடியோ',
    downloadPng: 'PNG பதிவிறக்கு',
  },
  bhajan: {
    ...EN_COPY.bhajan,
    title: 'பஜனை & ஆரத்தி ஆடியோ',
    all: 'அனைத்தும்',
    playAudio: '▶ ஆடியோ இயக்கு',
  },
  premium: {
    ...EN_COPY.premium,
    title: 'பக்தி பிரீமியம் திட்டங்கள்',
    claimOffer: 'சலுகை பெறுக',
  },
  tracker: {
    ...EN_COPY.tracker,
    title: 'சாதனா டிராக்கர்',
    signInBtn: 'முன்னேற்றத்தைக் காண உள்நுழைக',
  },
  notes: {
    ...EN_COPY.notes,
    title: '📝 என் குறிப்புகள்',
    refreshBtn: '↻ புதுப்பி',
    downloadBtn: '⬇ அனைத்தையும் பதிவிறக்கு (.txt)',
  },
};

const TE_COPY: PageCopy = {
  ...EN_COPY,
  jyotish: {
    ...EN_COPY.jyotish,
    title: '🔮 జ్యోతిష్యం & హస్త రేఖ (వేద జ్యోతిష్యం + AI)',
    tabBirthChart: '🪐 1. జన్మ జాతకం (ఉచితం)',
    tabPalm: '✋ 2. AI హస్త రేఖ',
    tabRashifal: '✨ నేటి రాశి ఫలాలు',
    tab3d: '🌍 3D నవగ్రహాలు & భూమి',
    enterBirthDetails: 'జనన వివరాలు నమోదు చేయండి',
    calculateBtn: 'జాతకం లెక్కించండి (ఉచితం)',
  },
  rashifal: {
    ...EN_COPY.rashifal,
    backBtn: '← జ్యోతిష్యానికి తిరిగి వెళ్ళండి',
    todayTitle: 'నేటి రాశి ఫలం',
    weeklyTitle: 'రాబోయే 7 రోజుల రాశి ఫలాలు',
    shareBtn: '🔗 రాశి ఫలం షేర్ చేయండి',
  },
  quoteStudio: {
    ...EN_COPY.quoteStudio,
    title: 'AI కోట్ ఇమేజ్ స్టూడియో',
    downloadPng: 'PNG డౌన్‌లోడ్ చేయండి',
  },
  bhajan: {
    ...EN_COPY.bhajan,
    title: 'భజన & ఆరతి ఆడియో',
    all: 'అన్నీ',
    playAudio: '▶ ఆడియో ప్లే చేయండి',
  },
  premium: {
    ...EN_COPY.premium,
    title: 'భక్తి ప్రీమియం ప్లాన్స్',
    claimOffer: 'ఆఫర్ పొందండి',
  },
  tracker: {
    ...EN_COPY.tracker,
    title: 'సాధన ట్రాకర్',
    signInBtn: 'పురోగతి చూడటానికి సైన్ ఇన్ చేయండి',
  },
  notes: {
    ...EN_COPY.notes,
    title: '📝 నా నోట్స్',
    refreshBtn: '↻ రిఫ్రెష్',
    downloadBtn: '⬇ అన్ని నోట్స్ డౌన్‌లోడ్ (.txt)',
  },
};

const BN_COPY: PageCopy = {
  ...EN_COPY,
  jyotish: {
    ...EN_COPY.jyotish,
    title: '🔮 জ্যোতিষ ও হস্তরেখা (বৈদিক কুণ্ডলী + AI)',
    tabBirthChart: '🪐 ১. জন্ম কুণ্ডলী (বিনামূল্যে)',
    tabPalm: '✋ ২. AI হস্তরেখা',
    tabRashifal: '✨ দৈনিক রাশিফল',
    tab3d: '🌍 3D নবগ্রহ ও পৃথিবী',
    enterBirthDetails: 'জন্মের বিবরণ দিন',
    calculateBtn: 'জন্ম কুণ্ডলী তৈরি করুন (বিনামূল্যে)',
  },
  rashifal: {
    ...EN_COPY.rashifal,
    backBtn: '← জ্যোতিষে ফিরে যান',
    todayTitle: 'আজকের রাশিফল',
    weeklyTitle: 'আগামী ৭ দিনের রাশিফল',
    shareBtn: '🔗 রাশিফল শেয়ার করুন',
  },
  quoteStudio: {
    ...EN_COPY.quoteStudio,
    title: 'AI কোট ইমেজ স্টুডিও',
    downloadPng: 'PNG ডাউনলোড করুন',
  },
  bhajan: {
    ...EN_COPY.bhajan,
    title: 'ভজন ও আরতি অডিও',
    all: 'সব',
    playAudio: '▶ অডিও চালান',
  },
  premium: {
    ...EN_COPY.premium,
    title: 'ভক্তি প্রিমিয়াম প্ল্যান',
    claimOffer: 'অফার নিন',
  },
  tracker: {
    ...EN_COPY.tracker,
    title: 'সাধনা ট্র্যাকার',
    signInBtn: 'অগ্রগতি দেখতে সাইন ইন করুন',
  },
  notes: {
    ...EN_COPY.notes,
    title: '📝 আমার নোট',
    refreshBtn: '↻ রিফ্রेश',
    downloadBtn: '⬇ সব নোট ডাউনলোড (.txt)',
  },
};

const PAGE_COPY_MAP: Record<AppLanguage, PageCopy> = {
  en: EN_COPY,
  hi: HI_COPY,
  mr: MR_COPY,
  gu: GU_COPY,
  ta: TA_COPY,
  te: TE_COPY,
  bn: BN_COPY,
};

export function getPageCopy(lang: AppLanguage): PageCopy {
  return PAGE_COPY_MAP[lang] || EN_COPY;
}
