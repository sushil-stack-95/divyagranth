export type AppLanguage = 'en' | 'hi' | 'mr' | 'gu' | 'ta' | 'te' | 'bn';

export const LANGUAGE_OPTIONS: Array<{ code: AppLanguage; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
];

export interface TranslationKeys {
  brand: string;
  navHome: string;
  navGranth: string;
  navJyotish: string;
  navQuoteStudio: string;
  navBhajan: string;
  navPremium: string;
  navMore: string;
  navPersonal: string;
  navTracker: string;
  navNotes: string;
  navReader: string;
  navSignIn: string;
  dailyShloka: string;
  dailyShlokaMeaning: string;
  shareShlokaBtn: string;
  libraryCardTitle: string;
  libraryCardDesc: string;
  openLibraryBtn: string;
  bhajanCardTitle: string;
  bhajanCardDesc: string;
  openBhajanBtn: string;
  trackerCardTitle: string;
  trackerCardDesc: string;
  viewTrackerBtn: string;
  upcomingFestivalsTitle: string;
  askAiJyotishBtn: string;
  closeJyotishBtn: string;
  personalCardTitle: string;
  personalCardDesc: string;
  openPersonalBtn: string;
  libraryTitle: string;
  searchPlaceholder: string;
  allLanguages: string;
  allCategories: string;
  readPdfBtn: string;
  personalTitle: string;
  personalSubtitle: string;
  pageLabel: string;
  bookmarkBtn: string;
  darkMode: string;
  lightMode: string;
  aiTitle: string;
  aiCreditsLeft: string;
  aiPlaceholder: string;
  explainBtn: string;
  translateBtn: string;
  bookmarksHeading: string;
  notesHeading: string;
  saveBtn: string;
  signInTitle: string;
  registerTitle: string;
  fullNamePlaceholder: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  signInBtn: string;
  registerBtn: string;
  switchToRegister: string;
  switchToLogin: string;
  signOutBtn: string;
  preferredLangLabel: string;
  noDocsFound: string;
}

const EN: TranslationKeys = {
  brand: 'ॐ DivyaGranth',
  navHome: 'Home',
  navGranth: 'Granth Library',
  navJyotish: '🔮 Jyotish & 3D',
  navQuoteStudio: 'Quote Studio',
  navBhajan: 'Bhajan',
  navPremium: 'Premium',
  navMore: 'More ▾',
  navPersonal: 'Personal PDFs',
  navTracker: 'Sadhana Tracker',
  navNotes: 'My Notes',
  navReader: 'Reader',
  navSignIn: 'Sign In',
  dailyShloka: 'DAILY SHLOKA',
  dailyShlokaMeaning:
    'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
  shareShlokaBtn: '🔗 Share Shloka',
  libraryCardTitle: 'Devotional Library',
  libraryCardDesc: 'Browse Aarti, Bhajan, Hanuman Chalisa, Mantra, Stotra, and Bhagavad Gita PDFs.',
  openLibraryBtn: 'Open Granth Library',
  bhajanCardTitle: 'Bhajan & Aarti',
  bhajanCardDesc: 'Listen to Aarti, Bhajan & Mantra audio with offline download and listening tracker.',
  openBhajanBtn: 'Open Bhajan & Aarti',
  trackerCardTitle: 'Learning Tracker',
  trackerCardDesc: 'Track daily reading goals, streaks, and weekly/monthly sadhana progress.',
  viewTrackerBtn: 'View Tracker',
  upcomingFestivalsTitle: 'Upcoming Festivals & Vrat',
  askAiJyotishBtn: 'Ask AI Jyotish',
  closeJyotishBtn: 'Close Jyotish',
  personalCardTitle: 'Personal PDF Reader',
  personalCardDesc: 'Open your own PDFs privately in the browser with AI Explain Simply.',
  openPersonalBtn: 'Open Personal PDF',
  libraryTitle: 'Devotional Library',
  searchPlaceholder: 'Search Aarti, Chalisa, Gita, Mantra...',
  allLanguages: 'All Languages',
  allCategories: 'All',
  readPdfBtn: 'Read PDF',
  personalTitle: 'Personal PDF Library',
  personalSubtitle:
    'Select a PDF from your computer to read locally in the browser with bookmarks and AI explanations.',
  pageLabel: 'Page:',
  bookmarkBtn: 'Bookmark Page',
  darkMode: 'Dark Mode',
  lightMode: 'Light Mode',
  aiTitle: 'AI Explain Simply & Translate',
  aiCreditsLeft: 'Explanation credits left:',
  aiPlaceholder: 'Paste or type a shloka or paragraph from the PDF...',
  explainBtn: 'Explain',
  translateBtn: 'Translate',
  bookmarksHeading: 'Bookmarks',
  notesHeading: 'Notes',
  saveBtn: 'Save',
  signInTitle: 'Sign In',
  registerTitle: 'Create Account',
  fullNamePlaceholder: 'Full Name',
  emailPlaceholder: 'Email',
  passwordPlaceholder: 'Password',
  signInBtn: 'Sign In',
  registerBtn: 'Register',
  switchToRegister: 'Need an account? Register',
  switchToLogin: 'Already have an account? Sign In',
  signOutBtn: 'Sign Out',
  preferredLangLabel: 'App Language',
  noDocsFound: 'No published documents found yet.',
};

const HI: TranslationKeys = {
  brand: 'ॐ दिव्यग्रंथ',
  navHome: 'होम',
  navGranth: 'ग्रंथ पुस्तकालय',
  navJyotish: '🔮 ज्योतिष और 3D',
  navQuoteStudio: 'कोट स्टूडियो',
  navBhajan: 'भजन',
  navPremium: 'प्रीमियम',
  navMore: 'अधिक ▾',
  navPersonal: 'व्यक्तिगत PDF',
  navTracker: 'साधना ट्रैकर',
  navNotes: 'मेरे नोट्स',
  navReader: 'रीडर',
  navSignIn: 'लॉगिन',
  dailyShloka: 'आज का श्लोक',
  dailyShlokaMeaning:
    'तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं। इसलिए कर्मफल की आसक्ति त्यागकर कर्तव्य का पालन करो।',
  shareShlokaBtn: '🔗 श्लोक शेयर करें',
  libraryCardTitle: 'भक्ति ग्रंथ पुस्तकालय',
  libraryCardDesc: 'आरती, भजन, हनुमान चालीसा, मंत्र, स्तोत्र और भगवद्गीता की PDF पढ़ें।',
  openLibraryBtn: 'ग्रंथ पुस्तकालय खोलें',
  bhajanCardTitle: 'भजन और आरती',
  bhajanCardDesc: 'आरती, भजन और मंत्र ऑडियो सुनें — ऑफलाइन डाउनलोड और ट्रैकर के साथ।',
  openBhajanBtn: 'भजन और आरती सुनें',
  trackerCardTitle: 'साधना ट्रैकर',
  trackerCardDesc: 'दैनिक पाठ लक्ष्य, स्ट्रीक और साप्ताहिक/मासिक साधना प्रगति देखें।',
  viewTrackerBtn: 'ट्रैकर देखें',
  upcomingFestivalsTitle: 'आगामी पर्व एवं व्रत',
  askAiJyotishBtn: 'AI ज्योतिष से पूछें',
  closeJyotishBtn: 'ज्योतिष बंद करें',
  personalCardTitle: 'व्यक्तिगत PDF रीडर',
  personalCardDesc: 'अपनी PDF फ़ाइलें निजी रूप से खोलें और AI से सरल व्याख्या पाएं।',
  openPersonalBtn: 'व्यक्तिगत PDF खोलें',
  libraryTitle: 'भक्ति ग्रंथ पुस्तकालय',
  searchPlaceholder: 'आरती, चालीसा, गीता, मंत्र खोजें...',
  allLanguages: 'सभी भाषाएं',
  allCategories: 'सभी',
  readPdfBtn: 'PDF पढ़ें',
  personalTitle: 'व्यक्तिगत PDF पुस्तकालय',
  personalSubtitle:
    'बुकमार्क और AI व्याख्या के साथ ब्राउज़र में पढ़ने के लिए अपने डिवाइस से PDF चुनें।',
  pageLabel: 'पृष्ठ:',
  bookmarkBtn: 'बुकमार्क करें',
  darkMode: 'डार्क मोड',
  lightMode: 'लाइट मोड',
  aiTitle: 'AI सरल व्याख्या और अनुवाद',
  aiCreditsLeft: 'शेष व्याख्या क्रेडिट:',
  aiPlaceholder: 'PDF से श्लोक या अनुच्छेद यहाँ पेस्ट करें...',
  explainBtn: 'सरल अर्थ',
  translateBtn: 'अनुवाद',
  bookmarksHeading: 'बुकमार्क',
  notesHeading: 'नोट्स',
  saveBtn: 'सहेजें',
  signInTitle: 'लॉगिन करें',
  registerTitle: 'नया खाता बनाएं',
  fullNamePlaceholder: 'पूरा नाम',
  emailPlaceholder: 'ईमेल',
  passwordPlaceholder: 'पासवर्ड',
  signInBtn: 'लॉगिन',
  registerBtn: 'रजिस्टर करें',
  switchToRegister: 'नया खाता चाहिए? रजिस्टर करें',
  switchToLogin: 'पहले से खाता है? लॉगिन करें',
  signOutBtn: 'लॉगआउट',
  preferredLangLabel: 'ऐप भाषा',
  noDocsFound: 'अभी कोई प्रकाशित ग्रंथ उपलब्ध नहीं है।',
};

const MR: TranslationKeys = {
  ...HI,
  brand: 'ॐ दिव्यग्रंथ',
  navHome: 'मुख्यपृष्ठ',
  navGranth: 'ग्रंथालय',
  navJyotish: '🔮 ज्योतिष आणि 3D',
  navQuoteStudio: 'सुविचार स्टुडिओ',
  navBhajan: 'भजन',
  navPremium: 'प्रीमियम',
  navMore: 'अधिक ▾',
  navPersonal: 'वैयक्तिक PDF',
  navTracker: 'साधना ट्रॅकर',
  navNotes: 'माझ्या नोंदी',
  navReader: 'वाचक',
  navSignIn: 'लॉगिन',
  dailyShloka: 'आजचा श्लोक',
  dailyShlokaMeaning: 'तुझा अधिकार फक्त कर्म करण्यावर आहे, फळावर नाही.',
  shareShlokaBtn: '🔗 श्लोक शेअर करा',
  libraryCardTitle: 'भक्ती ग्रंथालय',
  libraryCardDesc: 'आरती, भजन, हनुमान चालीसा, मंत्र, स्तोत्र आणि भगवद्गीता PDF वाचा.',
  openLibraryBtn: 'ग्रंथालय उघडा',
  bhajanCardTitle: 'भजन आणि आरती',
  bhajanCardDesc: 'आरती, भजन आणि मंत्र ऑडिओ ऐका — ऑफलाइन डाउनलोड आणि ट्रॅकरसह.',
  openBhajanBtn: 'भजन आणि आरती ऐका',
  trackerCardTitle: 'साधना ट्रॅकर',
  trackerCardDesc: 'दैनिक वाचन उद्दिष्टे, स्ट्रीक आणि साप्ताहिक/मासिक प्रगती पहा.',
  viewTrackerBtn: 'ट्रॅकर पहा',
  upcomingFestivalsTitle: 'येणारे सण आणि व्रत',
  askAiJyotishBtn: 'AI ज्योतिष विचारा',
  closeJyotishBtn: 'ज्योतिष बंद करा',
  personalCardTitle: 'वैयक्तिक PDF वाचक',
  personalCardDesc: 'तुमची PDF फाईल खाजगीरित्या उघडा आणि AI स्पष्टीकरण मिळवा.',
  openPersonalBtn: 'वैयक्तिक PDF उघडा',
  libraryTitle: 'भक्ती ग्रंथालय',
  searchPlaceholder: 'आरती, चालीसा, गीता, मंत्र शोधा...',
  allLanguages: 'सर्व भाषा',
  allCategories: 'सर्व',
  readPdfBtn: 'PDF वाचा',
  explainBtn: 'सोपा अर्थ',
  translateBtn: 'भाषांतर',
  saveBtn: 'जतन करा',
  signOutBtn: 'बाहेर पडा',
  preferredLangLabel: 'भाषा निवडा',
  noDocsFound: 'अद्याप कोणतेही प्रकाशित ग्रंथ उपलब्ध नाहीत.',
};

const GU: TranslationKeys = {
  ...HI,
  brand: 'ॐ દિવ્યગ્રંથ',
  navHome: 'હોમ',
  navGranth: 'ગ્રંથાલય',
  navJyotish: '🔮 જ્યોતિષ અને 3D',
  navQuoteStudio: 'ક્વોટ સ્ટુડિયો',
  navBhajan: 'ભજન',
  navPremium: 'પ્રીમિયમ',
  navMore: 'વધુ ▾',
  navPersonal: 'વ્યક્તિગત PDF',
  navTracker: 'સાધના ટ્રેકર',
  navNotes: 'મારી નોંધો',
  navReader: 'રીડર',
  navSignIn: 'લૉગિન',
  dailyShloka: 'આજનો શ્લોક',
  dailyShlokaMeaning: 'તમારો અધિકાર માત્ર કર્મ કરવાનો છે, તેના ફળ પર નહીં.',
  shareShlokaBtn: '🔗 શ્લોક શેર કરો',
  libraryCardTitle: 'ભક્તિ ગ્રંથાલય',
  libraryCardDesc: 'આરતી, ભજન, હનુમાન ચાલીસા, મંત્ર, સ્તોત્ર અને ભગવદ્ગીતા PDF વાંચો.',
  openLibraryBtn: 'ગ્રંથાલય ખોલો',
  bhajanCardTitle: 'ભજન અને આરતી',
  bhajanCardDesc: 'આરતી, ભજન અને મંત્ર ઑડિયો સાંભળો — ઑફલાઇન ડાઉનલોડ અને ટ્રેકર સાથે.',
  openBhajanBtn: 'ભજન અને આરતી ખોલો',
  trackerCardTitle: 'સાધના ટ્રેકર',
  trackerCardDesc: 'દૈનિક વાંચન લક્ષ્ય, સ્ટ્રીક અને સાપ્તાહિક/માસિક સાધના પ્રગતિ જુઓ.',
  viewTrackerBtn: 'ટ્રેકર જુઓ',
  upcomingFestivalsTitle: 'આગામી તહેવારો અને વ્રત',
  askAiJyotishBtn: 'AI જ્યોતિષ પૂછો',
  closeJyotishBtn: 'જ્યોતિષ બંધ કરો',
  personalCardTitle: 'વ્યક્તિગત PDF રીડર',
  personalCardDesc: 'તમારી PDF ફાઇલ ખાનગી રીતે ખોલો અને AI દ્વારા સરળ અર્થ મેળવો.',
  openPersonalBtn: 'વ્યક્તિગત PDF ખોલો',
  libraryTitle: 'ભક્તિ ગ્રંથાલય',
  searchPlaceholder: 'આરતી, ચાલીસા, ગીતા, મંત્ર શોધો...',
  allLanguages: 'બધી ભાષાઓ',
  allCategories: 'બધું',
  readPdfBtn: 'PDF વાંચો',
  explainBtn: 'સરળ અર્થ',
  translateBtn: 'અનુવાદ',
  saveBtn: 'સાચવો',
  signOutBtn: 'લૉગઆઉટ',
  preferredLangLabel: 'ભાષા',
  noDocsFound: 'હજુ સુધી કોઈ પ્રકાશિત ગ્રંથ ઉપલબ્ધ નથી.',
};

const TA: TranslationKeys = {
  ...EN,
  brand: 'ॐ திவ்யகிரந்த்',
  navHome: 'முகப்பு',
  navGranth: 'நூலகம்',
  navJyotish: '🔮 ஜோதிடம் & 3D',
  navQuoteStudio: 'வாசக ஸ்டுடியோ',
  navBhajan: 'பஜனை',
  navPremium: 'பிரீமியம்',
  navMore: 'மேலும் ▾',
  navPersonal: 'தனிப்பட்ட PDF',
  navTracker: 'சாதனா டிராக்கர்',
  navNotes: 'என் குறிப்புகள்',
  navReader: 'வாசிப்பாளர்',
  navSignIn: 'உள்நுழைக',
  dailyShloka: 'இன்றைய ஸ்லோகம்',
  shareShlokaBtn: '🔗 ஸ்லோகம் பகிர்',
  libraryCardTitle: 'பக்தி நூலகம்',
  libraryCardDesc: 'ஆரத்தி, பஜனை, அனுமன் சாலிசா, மந்திரம், ஸ்தோத்திரம் மற்றும் பகவத் கீதை PDF படிக்கவும்.',
  openLibraryBtn: 'நூலகத்தைத் திற',
  bhajanCardTitle: 'பஜனை & ஆரத்தி',
  bhajanCardDesc: 'ஆரத்தி, பஜனை மற்றும் மந்திர ஆடியோவை ஆஃப்லைன் டவுன்லோடுடன் கேளுங்கள்.',
  openBhajanBtn: 'பஜனை & ஆரத்தி திற',
  trackerCardTitle: 'சாதனா டிராக்கர்',
  trackerCardDesc: 'தினசரி வாசிப்பு இலக்குகள், தொடர்ச்சி மற்றும் வாராந்திர முன்னேற்றத்தை கண்காணிக்கவும்.',
  viewTrackerBtn: 'டிராக்கர் பார்',
  upcomingFestivalsTitle: 'வரவிருக்கும் பண்டிகைகள் & விரதம்',
  askAiJyotishBtn: 'AI ஜோதிடம் கேள்',
  closeJyotishBtn: 'ஜோதிடம் மூடு',
  personalCardTitle: 'தனிப்பட்ட PDF வாசிப்பாளர்',
  openPersonalBtn: 'தனிப்பட்ட PDF திற',
  libraryTitle: 'பக்தி நூலகம்',
  searchPlaceholder: 'ஆரத்தி, சாலிசா, கீதை, மந்திரம் தேடு...',
  allLanguages: 'அனைத்து மொழிகள்',
  allCategories: 'அனைத்தும்',
  readPdfBtn: 'PDF படி',
  explainBtn: 'விளக்கம்',
  translateBtn: 'மொழிபெயர்',
  saveBtn: 'சேமி',
  signOutBtn: 'வெளியேறு',
  preferredLangLabel: 'மொழி',
};

const TE: TranslationKeys = {
  ...EN,
  brand: 'ॐ దివ్యగ్రంథ్',
  navHome: 'హోమ్',
  navGranth: 'గ్రంథాలయం',
  navJyotish: '🔮 జ్యోతిష్యం & 3D',
  navQuoteStudio: 'కోట్ స్టూడియో',
  navBhajan: 'భజన',
  navPremium: 'ప్రీమియం',
  navMore: 'మరిన్ని ▾',
  navPersonal: 'వ్యక్తిగత PDF',
  navTracker: 'సాధన ట్రాకర్',
  navNotes: 'నా నోట్స్',
  navReader: 'రీడర్',
  navSignIn: 'సైన్ ఇన్',
  dailyShloka: 'నేటి శ్లోకం',
  shareShlokaBtn: '🔗 శ్లోకం షేర్ చేయండి',
  libraryCardTitle: 'భక్తి గ్రంథాలయం',
  libraryCardDesc: 'ఆరతి, భజన, హనుమాన్ చాలీసా, మంత్రం, స్తోత్రం మరియు భగవద్గీత PDF చదవండి.',
  openLibraryBtn: 'గ్రంథాలయాన్ని తెరవండి',
  bhajanCardTitle: 'భజన & ఆరతి',
  bhajanCardDesc: 'ఆరతి, భజన మరియు మంత్ర ఆడియోను ఆఫ్‌లైన్ డౌన్‌లోడ్‌తో వినండి.',
  openBhajanBtn: 'భజన & ఆరతి తెరవండి',
  trackerCardTitle: 'సాధన ట్రాకర్',
  trackerCardDesc: 'రోజువారీ పఠన లక్ష్యాలు, స్ట్రీక్ మరియు వార/నెలవారీ సాధన పురోగతిని ట్రాక్ చేయండి.',
  viewTrackerBtn: 'ట్రాకర్ చూడండి',
  upcomingFestivalsTitle: 'రాబోయే పండుగలు & వ్రతాలు',
  askAiJyotishBtn: 'AI జ్యోతిష్యం అడగండి',
  closeJyotishBtn: 'జ్యోతిష్యం మూసివేయండి',
  personalCardTitle: 'వ్యక్తిగత PDF రీడర్',
  openPersonalBtn: 'వ్యక్తిగత PDF తెరవండి',
  libraryTitle: 'భక్తి గ్రంథాలయం',
  searchPlaceholder: 'ఆరతి, చాలీసా, గీత, మంత్రం వెతకండి...',
  allLanguages: 'అన్ని భాషలు',
  allCategories: 'అన్నీ',
  readPdfBtn: 'PDF చదవండి',
  explainBtn: 'వివరణ',
  translateBtn: 'అనువాదం',
  saveBtn: 'సేవ్ చేయండి',
  signOutBtn: 'సైన్ అవుట్',
  preferredLangLabel: 'భాష',
};

const BN: TranslationKeys = {
  ...EN,
  brand: 'ॐ দিব্যগ্রন্থ',
  navHome: 'হোম',
  navGranth: 'গ্রন্থাগার',
  navJyotish: '🔮 জ্যোতিষ ও 3D',
  navQuoteStudio: 'কোট স্টুডিও',
  navBhajan: 'ভজন',
  navPremium: 'প্রিমিয়াম',
  navMore: 'আরও ▾',
  navPersonal: 'ব্যক্তিগত PDF',
  navTracker: 'সাধনা ট্র্যাকার',
  navNotes: 'আমার নোট',
  navReader: 'রিডার',
  navSignIn: 'সাইন ইন',
  dailyShloka: 'আজকের শ্লোক',
  shareShlokaBtn: '🔗 শ্লোক শেয়ার করুন',
  libraryCardTitle: 'ভক্তি গ্রন্থাগার',
  libraryCardDesc: 'আরতি, ভজন, হনুমান চালিসা, মন্ত্র, স্তোত্র এবং ভগবদ্গীতা PDF পড়ুন।',
  openLibraryBtn: 'গ্রন্থাগার খুলুন',
  bhajanCardTitle: 'ভজন ও আরতি',
  bhajanCardDesc: 'আরতি, ভজন এবং মন্ত্র অডিও শুনুন — অফলাইন ডাউনলোড ও ট্র্যাকারসহ।',
  openBhajanBtn: 'ভজন ও আরতি খুলুন',
  trackerCardTitle: 'সাধনা ট্র্যাকার',
  trackerCardDesc: 'দৈনিক পাঠের লক্ষ্য, স্ট্রিক এবং সাপ্তাহিক/মাসিক সাধনা অগ্রগতি দেখুন।',
  viewTrackerBtn: 'ট্র্যাকার দেখুন',
  upcomingFestivalsTitle: 'আসন্ন উৎসব ও ব্রত',
  askAiJyotishBtn: 'AI জ্যোতিষ জিজ্ঞাসা করুন',
  closeJyotishBtn: 'জ্যোতিষ বন্ধ করুন',
  personalCardTitle: 'ব্যক্তিগত PDF রিডার',
  openPersonalBtn: 'ব্যক্তিগত PDF খুলুন',
  libraryTitle: 'ভক্তি গ্রন্থাগার',
  searchPlaceholder: 'আরতি, চালিসা, গীতা, মন্ত্র খুঁজুন...',
  allLanguages: 'সব ভাষা',
  allCategories: 'সব',
  readPdfBtn: 'PDF পড়ুন',
  explainBtn: 'সহজ ব্যাখ্যা',
  translateBtn: 'অনুবাদ',
  saveBtn: 'সংরক্ষণ করুন',
  signOutBtn: 'সাইন আউট',
  preferredLangLabel: 'ভাষা',
};

export const TRANSLATIONS: Record<AppLanguage, TranslationKeys> = {
  en: EN,
  hi: HI,
  mr: MR,
  gu: GU,
  ta: TA,
  te: TE,
  bn: BN,
};

export function getStoredLanguage(): AppLanguage {
  const saved = localStorage.getItem('bhakti_app_lang') as AppLanguage | null;
  return saved && saved in TRANSLATIONS ? saved : 'en';
}

export function setStoredLanguage(lang: AppLanguage) {
  localStorage.setItem('bhakti_app_lang', lang);
}
