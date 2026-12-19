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
  navPersonal: string;
  navReader: string;
  navSignIn: string;
  dailyShloka: string;
  dailyShlokaMeaning: string;
  libraryCardTitle: string;
  libraryCardDesc: string;
  openLibraryBtn: string;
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
  navPersonal: 'Personal PDFs',
  navReader: 'Reader',
  navSignIn: 'Sign In',
  dailyShloka: 'DAILY SHLOKA',
  dailyShlokaMeaning:
    'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
  libraryCardTitle: 'Devotional Library',
  libraryCardDesc: 'Browse Aarti, Bhajan, Hanuman Chalisa, Mantra, Stotra, and Bhagavad Gita PDFs.',
  openLibraryBtn: 'Open Granth Library',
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
  navPersonal: 'व्यक्तिगत PDF',
  navReader: 'रीडर',
  navSignIn: 'लॉगिन',
  dailyShloka: 'आज का श्लोक',
  dailyShlokaMeaning:
    'तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं। इसलिए कर्मफल की आसक्ति त्यागकर कर्तव्य का पालन करो।',
  libraryCardTitle: 'भक्ति ग्रंथ पुस्तकालय',
  libraryCardDesc: 'आरती, भजन, हनुमान चालीसा, मंत्र, स्तोत्र और भगवद्गीता की PDF पढ़ें।',
  openLibraryBtn: 'ग्रंथ पुस्तकालय खोलें',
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
  brand: 'ॐ दैनिक भक्ती सोबती',
  navHome: 'मुख्यपृष्ठ',
  navGranth: 'ग्रंथालय',
  navPersonal: 'वैयक्तिक PDF',
  navSignIn: 'लॉगिन',
  dailyShloka: 'आजचा श्लोक',
  dailyShlokaMeaning: 'तुझा अधिकार फक्त कर्म करण्यावर आहे, फळावर नाही.',
  libraryCardTitle: 'भक्ती ग्रंथालय',
  libraryCardDesc: 'आरती, भजन, हनुमान चालीसा, मंत्र, स्तोत्र आणि भगवद्गीता PDF वाचा.',
  openLibraryBtn: 'ग्रंथालय उघडा',
  personalCardTitle: 'वैयक्तिक PDF वाचक',
  openPersonalBtn: 'वैयक्तिक PDF उघडा',
  libraryTitle: 'भक्ती ग्रंथालय',
  allLanguages: 'सर्व भाषा',
  allCategories: 'सर्व',
  readPdfBtn: 'PDF वाचा',
  explainBtn: 'सोपा अर्थ',
  translateBtn: 'भाषांतर',
  saveBtn: 'जतन करा',
  preferredLangLabel: 'भाषा निवडा',
};

const GU: TranslationKeys = {
  ...HI,
  brand: 'ॐ દૈનિક ભક્તિ સાથી',
  navHome: 'હોમ',
  navGranth: 'ગ્રંથાલય',
  navPersonal: 'વ્યક્તિગત PDF',
  navSignIn: 'લૉગિન',
  dailyShloka: 'આજનો શ્લોક',
  dailyShlokaMeaning: 'તમારો અધિકાર માત્ર કર્મ કરવાનો છે, તેના ફળ પર નહીં.',
  libraryCardTitle: 'ભક્તિ ગ્રંથાલય',
  libraryCardDesc: 'આરતી, ભજન, હનુમાન ચાલીસા, મંત્ર, સ્તોત્ર અને ભગવદ્ગીતા PDF વાંચો.',
  openLibraryBtn: 'ગ્રંથાલય ખોલો',
  openPersonalBtn: 'વ્યક્તિગત PDF ખોલો',
  libraryTitle: 'ભક્તિ ગ્રંથાલય',
  allLanguages: 'બધી ભાષાઓ',
  allCategories: 'બધું',
  readPdfBtn: 'PDF વાંચો',
  explainBtn: 'સરળ અર્થ',
  translateBtn: 'અનુવાદ',
  saveBtn: 'સાચવો',
  preferredLangLabel: 'ભાષા',
};

const TA: TranslationKeys = {
  ...EN,
  brand: 'ॐ தினசரி பக்தி துணைவன்',
  navHome: 'முகப்பு',
  navGranth: 'நூலகம்',
  navPersonal: 'தனிப்பட்ட PDF',
  navSignIn: 'உள்நுழைக',
  dailyShloka: 'இன்றைய ஸ்லோகம்',
  libraryCardTitle: 'பக்தி நூலகம்',
  openLibraryBtn: 'நூலகத்தைத் திற',
  allLanguages: 'அனைத்து மொழிகள்',
  allCategories: 'அனைத்தும்',
  readPdfBtn: 'PDF படி',
  explainBtn: 'விளக்கம்',
  translateBtn: 'மொழிபெயர்',
  preferredLangLabel: 'மொழி',
};

const TE: TranslationKeys = {
  ...EN,
  brand: 'ॐ దైనిక భక్తి సహచరుడు',
  navHome: 'హోమ్',
  navGranth: 'గ్రంథాలయం',
  navPersonal: 'వ్యక్తిగత PDF',
  navSignIn: 'సైన్ ఇన్',
  dailyShloka: 'నేటి శ్లోకం',
  libraryCardTitle: 'భక్తి గ్రంథాలయం',
  openLibraryBtn: 'గ్రంథాలయాన్ని తెరవండి',
  allLanguages: 'అన్ని భాషలు',
  allCategories: 'అన్నీ',
  readPdfBtn: 'PDF చదవండి',
  explainBtn: 'వివరణ',
  translateBtn: 'అనువాదం',
  preferredLangLabel: 'భాష',
};

const BN: TranslationKeys = {
  ...EN,
  brand: 'ॐ দৈনিক ভক্তি সঙ্গী',
  navHome: 'হোম',
  navGranth: 'গ্রন্থাগার',
  navPersonal: 'ব্যক্তিগত PDF',
  navSignIn: 'সাইন ইন',
  dailyShloka: 'আজকের শ্লোক',
  libraryCardTitle: 'ভক্তি গ্রন্থাগার',
  openLibraryBtn: 'গ্রন্থাগার খুলুন',
  allLanguages: 'সব ভাষা',
  allCategories: 'সব',
  readPdfBtn: 'PDF পড়ুন',
  explainBtn: 'সহজ ব্যাখ্যা',
  translateBtn: 'অনুবাদ',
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
