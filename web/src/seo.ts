import type { AppLanguage } from './i18n';

export interface SeoMeta {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
}

export const SITE_ORIGIN = 'https://divyagranth.vibears.in';

export const SUPPORTED_SEO_LANGS: AppLanguage[] = ['en', 'hi', 'mr', 'gu', 'ta', 'te', 'bn'];

const LANG_OG_LOCALE: Record<AppLanguage, string> = {
  en: 'en_IN',
  hi: 'hi_IN',
  mr: 'mr_IN',
  gu: 'gu_IN',
  ta: 'ta_IN',
  te: 'te_IN',
  bn: 'bn_IN',
};

const REGIONAL_FONT_HREF: Partial<Record<AppLanguage, string>> = {
  gu: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&display=swap',
  ta: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;600;700&display=swap',
  te: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&display=swap',
  bn: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&display=swap',
};

const LANG_SEO_LABELS: Record<AppLanguage, { suffix: string; keywords: string }> = {
  en: {
    suffix: '',
    keywords: 'DivyaGranth, Bhagavad Gita, Hanuman Chalisa, Aarti, Rashifal, Sanatan Dharma',
  },
  hi: {
    suffix: ' | हिन्दी',
    keywords: 'दिव्यग्रंथ, भगवद गीता हिंदी, हनुमान चालीसा, आरती संग्रह, आज का राशिफल',
  },
  mr: {
    suffix: ' | मराठी (Marathi)',
    keywords: 'दिव्यग्रंथ मराठी, भगवद्गीता मराठी, हनुमान चालीसा मराठी, आरती संग्रह, राशीभविष्य',
  },
  gu: {
    suffix: ' | ગુજરાતી (Gujarati)',
    keywords: 'દિવ્યગ્રંથ ગુજરાતી, ભગવદ્ ગીતા ગુજરાતી, હનુમાન ચાલીસા, આરતી સંગ્રહ, આજનું રાશિફળ',
  },
  ta: {
    suffix: ' | தமிழ் (Tamil)',
    keywords: 'திவ்யகிரந்த் தமிழ், பகவத் கீதை தமிழ், அனுமன் சாலிசா, ஆரத்தி, இன்றைய ராசிபலன்',
  },
  te: {
    suffix: ' | తెలుగు (Telugu)',
    keywords: 'దివ్యగ్రంథ్ తెలుగు, భగవద్గీత తెలుగు, హనుమాన్ చాలీసా, ఆరతి, నేటి రాశి ఫలాలు',
  },
  bn: {
    suffix: ' | বাংলা (Bengali)',
    keywords: 'দিব্যগ্রন্থ বাংলা, ভগবদ্গীতা বাংলা, হনুমান চালিসা, আরতি সংগ্রহ, আজকের রাশিফল',
  },
};

export function stripLangPrefix(pathname: string): { lang: AppLanguage | null; basePath: string } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = clean.match(/^\/(en|hi|mr|gu|ta|te|bn)(\/.*)?$/i);
  if (!match) {
    return { lang: null, basePath: clean };
  }
  const lang = match[1].toLowerCase() as AppLanguage;
  const rest = match[2] ? match[2].replace(/\/+$/, '') || '/' : '/';
  return { lang, basePath: rest };
}

export function buildLocalizedPath(basePath: string, lang: AppLanguage): string {
  const normalizedBase = basePath.startsWith('/') ? basePath : `/${basePath}`;
  if (lang === 'en') {
    return normalizedBase;
  }
  return normalizedBase === '/' ? `/${lang}` : `/${lang}${normalizedBase}`;
}

export function ensureRegionalFontLoaded(lang: AppLanguage): void {
  const href = REGIONAL_FONT_HREF[lang];
  if (!href) return;
  const id = `dg-font-${lang}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export const CATEGORY_SEO: Record<string, SeoMeta> = {
  aarti: {
    title: 'आरती संग्रह हिंदी में | Aarti Sangrah Hindi me | Ganesh, Lakshmi, Shiv Aarti PDF | DivyaGranth',
    description:
      'Read & download Ganesh, Jagdish, Lakshmi, Durga, Shiv & Hanuman Aarti PDF in Hindi. रोज़ाना पूजा के लिए संपूर्ण आरती संग्रह।',
    keywords: 'आरती संग्रह, Aarti Sangrah Hindi me, Om Jai Jagdish Hare PDF, Ganesh Aarti, Lakshmi Aarti, DivyaGranth',
    canonicalPath: '/category/aarti',
  },
  bhajan: {
    title: 'मधुर भक्ति भजन संग्रह | Bhajan Lyrics & PDF Hindi me | Kabir, Surdas, Meera | DivyaGranth',
    description:
      'Read & listen to Ram Dhun, Vaishnav Jan, Kabir Amritvani, Surdas & Krishna Bhajans in Hindi & Hinglish.',
    keywords: 'भजन संग्रह, Bhajan Hindi me, Kabir Amritvani, Achyutam Keshavam, Meera Bhajan, DivyaGranth',
    canonicalPath: '/category/bhajan',
  },
  'hanuman-chalisa': {
    title: 'श्री हनुमान चालीसा, बजरंग बाण एवं सुंदरकांड PDF | Hanuman Chalisa Hindi me | DivyaGranth',
    description:
      'Read complete Shri Hanuman Chalisa, Bajrang Baan, Hanumanashtak, Sunderkand & Hanuman Bahuk PDF with AI explanation & Satsang audio.',
    keywords: 'हनुमान चालीसा, Hanuman Chalisa PDF Hindi me, Bajrang Baan, Sunderkand Saar, Sankatmochan, DivyaGranth',
    canonicalPath: '/category/hanuman-chalisa',
  },
  mantra: {
    title: 'वैदिक एवं पौराणिक मंत्र संग्रह | Gayatri, Mahamrityunjaya & Navgraha Mantra PDF | DivyaGranth',
    description:
      'Read Gayatri Mantra, Mahamrityunjaya Mantra, Navgraha Stotra, Durga Saptashati Siddha Mantra & Shanti Mantras with Hindi meaning.',
    keywords: 'मंत्र संग्रह, Gayatri Mantra Hindi me, Mahamrityunjaya Mantra PDF, Navgraha Mantra, Vedic Mantra, DivyaGranth',
    canonicalPath: '/category/mantra',
  },
  stotra: {
    title: 'स्तोत्र एवं स्तुति संग्रह | Shiv Tandav, Vishnu Sahasranama & Aditya Hridaya PDF | DivyaGranth',
    description:
      'Read Shiv Tandav Stotram, Mahishasura Mardini, Vishnu Sahasranama, Aditya Hridaya Stotra & Kanakadhara Stotram PDF in Hindi.',
    keywords: 'स्तोत्र संग्रह, Shiv Tandav Stotram PDF, Vishnu Sahasranama Hindi me, Aditya Hridaya Stotra, DivyaGranth',
    canonicalPath: '/category/stotra',
  },
  'vrat-katha': {
    title: 'संपूर्ण व्रत कथा एवं पूजन विधि | Ekadashi, Satyanarayan, Karwa Chauth Katha PDF | DivyaGranth',
    description:
      'Read Ekadashi Vrat Katha, Shri Satyanarayan Katha, Pradosh Vrat, Somvar Vrat & Karwa Chauth Katha PDF in Hindi.',
    keywords: 'व्रत कथा, Ekadashi Vrat Katha Hindi me, Satyanarayan Katha PDF, Pradosh Vrat, Vrat Katha Sangrah, DivyaGranth',
    canonicalPath: '/category/vrat-katha',
  },
  'festival-pooja-vidhi': {
    title: 'त्योहार एवं संपूर्ण पूजा विधि | Diwali, Ganesh, Navratri, Griha Pravesh Pooja Vidhi PDF | DivyaGranth',
    description:
      'Step-by-step Samagri & Vidhi for Ganesh Chaturthi, Diwali Lakshmi Pujan, Navratri Kalash Sthapana, Rudrabhishek & Griha Pravesh.',
    keywords: 'पूजा विधि, Festival Pooja Vidhi Hindi me, Diwali Pujan Vidhi PDF, Navratri Kalash Sthapana, Rudrabhishek Vidhi, DivyaGranth',
    canonicalPath: '/category/festival-pooja-vidhi',
  },
  'daily-prayers': {
    title: 'दैनिक प्रार्थना, संध्या वंदना एवं ध्यान | Daily Prayers, Surya Arghya & Shanti Path PDF | DivyaGranth',
    description:
      'Morning Kar Darshan, Pratah Smaran, Surya Arghya Vidhi, Sandhya Vandana, Bhojan Mantra & Ratri Shayan Prarthana.',
    keywords: 'दैनिक प्रार्थना, Daily Prayers Hindi me, Pratah Smaran PDF, Surya Arghya Mantra, Sandhya Vandana, DivyaGranth',
    canonicalPath: '/category/daily-prayers',
  },
  'bhagavad-gita': {
    title: 'श्रीमद्भगवद्गीता सभी अध्याय हिंदी अर्थ सहित | Bhagavad Gita Hindi me PDF | DivyaGranth',
    description:
      'Read Shrimad Bhagavad Gita chapters in Hindi & English with AI Shloka explanation, Sankhya Yoga, Karma Yoga, Bhakti Yoga & Gita Saar.',
    keywords: 'भगवद्गीता हिंदी में, Bhagavad Gita Hindi me PDF, Gita Saar, Karma Yoga, Shrimad Bhagavad Gita, DivyaGranth',
    canonicalPath: '/category/bhagavad-gita',
  },
  'spiritual-books': {
    title: 'आध्यात्मिक ग्रंथ एवं दर्शन | Upanishad, Ramcharitmanas, Yoga Sutras & Vivekananda PDF | DivyaGranth',
    description:
      'Explore Isha Upanishad, Patanjali Yoga Sutras, Ramcharitmanas Bal Kand, Narad Bhakti Sutra & Swami Vivekananda teachings.',
    keywords: 'आध्यात्मिक ग्रंथ, Spiritual Books Hindi PDF, Upanishad Saar, Ramcharitmanas, Patanjali Yoga Sutra, DivyaGranth',
    canonicalPath: '/category/spiritual-books',
  },
  'other-devotional-books': {
    title: 'अन्य भक्ति पुस्तकें एवं जीवन चरित्र | Tulsidas, Chanakya Niti & Sadhana Guide PDF | DivyaGranth',
    description:
      'Read Goswami Tulsidas Jeevan Charitra, Sampoorna Chanakya Niti, Tulsi Vivah Vidhi & Bhakti Sadhana guides on DivyaGranth.',
    keywords: 'भक्ति पुस्तकें, Chanakya Niti Hindi PDF, Tulsidas Charitra, Devotional Books Hindi me, DivyaGranth',
    canonicalPath: '/category/other-devotional-books',
  },
};

export const PAGE_SEO: Record<string, SeoMeta> = {
  home: {
    title: 'DivyaGranth – Daily Devotional Companion | गीता, हनुमान चालीसा, आरती एवं राशिफल',
    description:
      'Read Bhagavad Gita, Hanuman Chalisa, Aarti, Bhajan, Vrat Katha & Pooja Vidhi in Hindi, Hinglish & English. AI Shloka explainer, Satsang audio & Daily Rashifal.',
    keywords: 'DivyaGranth, Bhagavad Gita Hindi me, Hanuman Chalisa PDF, Aarti Sangrah, Aaj ka Rashifal, Bhajan, Sanatan Dharma',
    canonicalPath: '/',
  },
  granth: {
    title: 'ग्रंथ पुस्तकालय | Devotional Granth Library – Gita, Hanuman Chalisa, Aarti & Pooja Vidhi PDF | DivyaGranth',
    description:
      'Browse 50+ sacred PDFs across Aarti, Bhajan, Hanuman Chalisa, Mantra, Stotra, Vrat Katha, Pooja Vidhi & Bhagavad Gita in Hindi & English.',
    keywords: 'Granth Library, Hindi Devotional PDF, Aarti PDF, Chalisa PDF, Vrat Katha Hindi me, Pooja Vidhi PDF, DivyaGranth',
    canonicalPath: '/granths',
  },
  jyotish: {
    title: 'वैदिक ज्योतिष, कुंडली, हस्तरेखा एवं 3D नवग्रह | Vedic Jyotish, Kundli & Palm Reading | DivyaGranth',
    description:
      'Get AI Vedic Kundli analysis by DOB, Hast Rekha (Palm Reading), interactive 3D Earth, Moon & Navagraha darshan, and Today + 7-Day Rashifal.',
    keywords: 'Vedic Jyotish, Kundli Hindi me, Hast Rekha Palm Reading AI, Aaj ka Rashifal, 3D Navagraha, DivyaGranth',
    canonicalPath: '/jyotish',
  },
  create: {
    title: 'भक्ति कोट स्टूडियो | AI Devotional Quote Card & Wallpaper Maker | DivyaGranth',
    description:
      'Create & share beautiful Bhagavad Gita Shloka cards, Hanuman Chalisa quotes & daily Suvichar wallpapers with short links.',
    keywords: 'Quote Studio, Gita Quote Maker, Hindi Suvichar Card, Devotional Wallpaper, DivyaGranth',
    canonicalPath: '/quote-studio',
  },
  bhajan: {
    title: 'भजन एवं सत्संग ऑडियो | Bhajan, Aarti & Mantra Audio Player | DivyaGranth',
    description:
      'Listen to soothing Bhajans, Aarti, Hanuman Chalisa & Vedic Mantras with background Satsang audio playback.',
    keywords: 'Bhajan Audio, Aarti MP3, Hanuman Chalisa Audio, Mantra Chanting, Satsang Player, DivyaGranth',
    canonicalPath: '/bhajan',
  },
  tracker: {
    title: 'साधना और रीडिंग स्ट्रीक ट्रैकर | Daily Sadhana & Reading Tracker | DivyaGranth',
    description:
      'Track your daily Gita reading streak, mantra jaap, pages read, and spiritual consistency on DivyaGranth.',
    keywords: 'Sadhana Tracker, Reading Streak, Daily Bhakti Habit, DivyaGranth',
    canonicalPath: '/tracker',
  },
  premium: {
    title: 'दिव्यग्रंथ प्रीमियम प्लान्स | DivyaGranth Premium Plans – AI Credits, Ad-Free & Full Library',
    description:
      'Unlock unlimited Granth PDFs, AI Shloka explanations, Vedic Jyotish Kundli & Hast Rekha readings, and ad-free devotional experience.',
    keywords: 'DivyaGranth Premium, AI Jyotish Plan, Ad-Free Bhakti App, DivyaGranth Plans',
    canonicalPath: '/plans',
  },
  notes: {
    title: 'मेरे सेव किए हुए नोट्स एवं वॉइस नोट्स | My Saved & Voice Reading Notes | DivyaGranth',
    description:
      'View, download, and manage your personal page notes and voice-transcribed spiritual insights across all Granths.',
    keywords: 'Reading Notes, Voice Notes Bhakti, Saved Granth Notes, DivyaGranth',
    canonicalPath: '/notes',
  },
  personal: {
    title: 'पर्सनल पीडीएफ लाइब्रेरी | Personal PDF Reader with AI Explain Simply | DivyaGranth',
    description:
      'Open and read your own devotional PDFs privately in the browser with bookmarks, dark mode, and AI explanations.',
    keywords: 'Personal PDF Reader, Private Granth Reader, AI PDF Explainer, DivyaGranth',
    canonicalPath: '/personal',
  },
  profile: {
    title: 'प्रोफाइल एवं रेफरल क्रेडिट्स | Profile & AI Credit Tracker | DivyaGranth',
    description:
      'Manage your DivyaGranth profile, AI credit usage, referral rewards, and preferred regional language.',
    keywords: 'DivyaGranth Profile, AI Credits, Referral Rewards',
    canonicalPath: '/profile',
  },
  admin: {
    title: 'Admin Portal & Demo Login | DivyaGranth',
    description: 'DivyaGranth Admin Portal and Demo User access.',
    keywords: 'DivyaGranth Admin, Demo Login',
    canonicalPath: '/admin',
  },
};

function upsertMeta(selector: string, attrName: 'name' | 'property', attrVal: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertHreflangLinks(basePath: string): void {
  const existing = document.querySelectorAll('link[rel="alternate"][hreflang]');
  existing.forEach((el) => el.remove());

  const cleanBase = basePath.startsWith('/') ? basePath : `/${basePath}`;

  const xDefault = document.createElement('link');
  xDefault.rel = 'alternate';
  xDefault.setAttribute('hreflang', 'x-default');
  xDefault.href = `${SITE_ORIGIN}${cleanBase}`;
  document.head.appendChild(xDefault);

  for (const lang of SUPPORTED_SEO_LANGS) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.setAttribute('hreflang', `${lang}-IN`);
    link.href = `${SITE_ORIGIN}${buildLocalizedPath(cleanBase, lang)}`;
    document.head.appendChild(link);
  }
}

export function applySeoMeta(meta: SeoMeta, lang: AppLanguage = 'en'): void {
  const basePath = meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`;
  const localizedPath = buildLocalizedPath(basePath, lang);
  const fullUrl = `${SITE_ORIGIN}${localizedPath}`;
  const langMeta = LANG_SEO_LABELS[lang] || LANG_SEO_LABELS.en;
  const localizedTitle = langMeta.suffix && !meta.title.includes(langMeta.suffix) ? `${meta.title}${langMeta.suffix}` : meta.title;
  const localizedKeywords = `${meta.keywords}, ${langMeta.keywords}`;

  document.documentElement.lang = lang;
  ensureRegionalFontLoaded(lang);

  document.title = localizedTitle;
  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  upsertMeta('meta[name="keywords"]', 'name', 'keywords', localizedKeywords);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', localizedTitle);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', fullUrl);
  upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', LANG_OG_LOCALE[lang] || 'hi_IN');
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', localizedTitle);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.rel = 'canonical';
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute('href', fullUrl);

  upsertHreflangLinks(basePath);
}
