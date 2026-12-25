export interface SeoMeta {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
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
    title: 'पावन वैदिक मंत्र एवं नवग्रह बीज मंत्र | Mantra Sangrah Hindi & Sanskrit | DivyaGranth',
    description:
      'Gayatri Mantra, Mahamrityunjaya Mantra, Navagraha Beej Mantra, Vishnu & Shakti Mantras with meaning & audio.',
    keywords: 'वैदिक मंत्र, Gayatri Mantra Hindi me, Mahamrityunjaya Mantra, Navagraha Mantra, DivyaGranth',
    canonicalPath: '/category/mantra',
  },
  stotra: {
    title: 'श्री शिव ताण्डव, राम रक्षा एवं आदित्य हृदय स्तोत्रम् | Stotra Sangrah PDF | DivyaGranth',
    description:
      'Read Shiv Tandav Stotram, Ram Raksha Stotram, Mahishasura Mardini & Aditya Hridaya Stotram in Sanskrit & Hindi.',
    keywords: 'स्तोत्र संग्रह, Shiv Tandav Stotram, Ram Raksha Stotram PDF, Aditya Hridaya Stotram, DivyaGranth',
    canonicalPath: '/category/stotra',
  },
  'vrat-katha': {
    title: 'व्रत कथा संग्रह हिंदी में | Satyanarayan, Ekadashi, Pradosh & Somvar Vrat Katha PDF | DivyaGranth',
    description:
      'Complete Vrat Katha PDFs in Hindi: Satyanarayan, Somvar Pradosh, Nirjala Ekadashi, Santoshi Mata, Karwa Chauth & Teej.',
    keywords: 'व्रत कथा, Vrat Katha Hindi me, Satyanarayan Vrat Katha PDF, Ekadashi Vrat Katha, Pradosh Vrat, DivyaGranth',
    canonicalPath: '/category/vrat-katha',
  },
  'festival-pooja-vidhi': {
    title: 'संपूर्ण पूजा विधि एवं सामग्री PDF | Pooja Vidhi Hindi me — Rudrabhishek, Griha Pravesh | DivyaGranth',
    description:
      'Step-by-step Pooja Vidhi PDFs in Hindi: Shodashopachar, Rudrabhishek, Navagraha Havan, Griha Pravesh, Vastu, Vahan & Solah Sanskar.',
    keywords: 'पूजा विधि, Pooja Vidhi Hindi me, Rudrabhishek Vidhi PDF, Griha Pravesh Pooja, Navagraha Shanti, DivyaGranth',
    canonicalPath: '/category/festival-pooja-vidhi',
  },
  'daily-prayers': {
    title: 'प्रातः एवं सायं दैनिक प्रार्थना | Daily Prayers & Shlokas for Morning & Students | DivyaGranth',
    description:
      'Daily morning Pratah Vandana, Bhojan Mantra, Sandhya Deep, Kshama Prarthana & Student Shlokas in Sanskrit & Hindi.',
    keywords: 'दैनिक प्रार्थना, Morning Prayers Hindi me, Bhojan Mantra, Student Shlokas, Sandhya Vandana, DivyaGranth',
    canonicalPath: '/category/daily-prayers',
  },
  'bhagavad-gita': {
    title: 'श्रीमद्भगवद्गीता हिंदी में संपूर्ण | Bhagavad Gita Hindi me — All 18 Chapters PDF | DivyaGranth',
    description:
      'Read complete 18-chapter Shrimad Bhagavad Gita in Hindi with shloka meaning, AI simple explanation & Satsang voice.',
    keywords: 'श्रीमद्भगवद्गीता, Bhagavad Gita Hindi me, Bhagavad Gita All 18 Chapters PDF, Gita Chapter 2, Gita Chapter 12, DivyaGranth',
    canonicalPath: '/category/bhagavad-gita',
  },
  'spiritual-books': {
    title: 'आध्यात्मिक पुस्तकें हिंदी में | Ramcharitmanas, Chanakya Niti, Vidur Niti PDF | DivyaGranth',
    description:
      'Read Ramcharitmanas Balkand, Chanakya Niti, Vidur Niti, Shrimad Bhagavat Saar & Sant Dohavali PDFs online.',
    keywords: 'आध्यात्मिक पुस्तकें, Chanakya Niti Hindi me, Vidur Niti PDF, Ramcharitmanas, Kabir Dohe, DivyaGranth',
    canonicalPath: '/category/spiritual-books',
  },
  'other-devotional-books': {
    title: 'दुर्गा सप्तशती, गंगा स्तुति, शनि देव एवं तुलसी पूजन PDF | Devotional Books | DivyaGranth',
    description:
      'Read Siddha Kunjika Stotram, Ganga & Narmada Ashtak, Shani Dev Stotra & Tulsi Poojan PDFs.',
    keywords: 'दुर्गा सप्तशती, Siddha Kunjika Stotram, Shani Dev Stotra, Ganga Stuti, Tulsi Poojan, DivyaGranth',
    canonicalPath: '/category/other-devotional-books',
  },
};

export const PAGE_SEO: Record<string, SeoMeta> = {
  home: {
    title: 'DivyaGranth – Daily Devotional Companion | गीता, हनुमान चालीसा, आरती, ज्योतिष एवं 3D नवग्रह',
    description:
      'Read Shrimad Bhagavad Gita, Hanuman Chalisa, Aarti, Bhajan & Pooja Vidhi PDFs in Hindi & English. Get AI Shloka Explanations, Free DOB Kundli, AI Palm Reading & 3D Navagraha on DivyaGranth.',
    keywords:
      'DivyaGranth, Bhagavad Gita Hindi me, Hanuman Chalisa PDF, Aarti Sangrah, Pooja Vidhi, Aaj ka Rashifal, Free Kundli Hindi me, Hast Rekha, 3D Navagraha',
    canonicalPath: '/',
  },
  granth: {
    title: 'भक्ति पुस्तकालय — ६७+ ग्रंथ, आरती एवं पूजा विधि PDF | Granth Library Hindi me | DivyaGranth',
    description:
      'Browse 67+ original devotional PDFs across 11 categories: Bhagavad Gita, Hanuman Chalisa, Aarti, Bhajan, Mantra, Stotra, Vrat Katha & Pooja Vidhi.',
    keywords:
      'Granth Library, Devotional PDFs Hindi me, Bhagavad Gita PDF, Hanuman Chalisa, Aarti, Pooja Vidhi PDF, DivyaGranth',
    canonicalPath: '/granths',
  },
  jyotish: {
    title: 'मुफ्त जन्म कुंडली, हस्तरेखा एवं 3D नवग्रह | Free Vedic Kundli, Palm Reading & Rashifal | DivyaGranth',
    description:
      'Calculate free Lahiri Ayanamsa DOB Birth Chart (with unknown birth time support), AI Palm Reading (Hast Rekha), Today & 7-Day Rashifal, and interactive 3D Navagraha.',
    keywords:
      'मुफ्त कुंडली, Free Kundli Hindi me, DOB Birth Chart, Hast Rekha AI, Palm Reading Online, 3D Navagraha, Aaj ka Rashifal, DivyaGranth',
    canonicalPath: '/jyotish',
  },
  create: {
    title: 'AI Quote Image Studio | भक्ति सुविचार एवं श्लोक कार्ड बनाएं | DivyaGranth',
    description:
      'Create devotional WhatsApp & Instagram quote cards with AI backgrounds and crisp Devanagari & English typography.',
    keywords: 'Devotional Quote Maker, Shloka Image Creator, Bhakti Status Hindi me, AI Quote Studio, DivyaGranth',
    canonicalPath: '/quote-studio',
  },
  bhajan: {
    title: 'भजन, आरती एवं मंत्र ऑडियो | Bhajan & Aarti Satsang Audio Player | DivyaGranth',
    description:
      'Listen to soothing Aarti, Bhajan & Vedic Mantra Satsang audio with offline playback & favorites.',
    keywords: 'Bhajan Audio, Aarti Player, Gayatri Mantra Audio, Satsang Audio Hindi me, DivyaGranth',
    canonicalPath: '/bhajan',
  },
  tracker: {
    title: 'दैनिक साधना एवं स्वाध्याय ट्रैकर | Daily Reading Streak & Sadhana Tracker | DivyaGranth',
    description:
      'Track your daily scripture reading minutes, shlokas learned, and spiritual habit streaks.',
    keywords: 'Sadhana Tracker, Daily Gita Reading Streak, Bhakti Habit Tracker, DivyaGranth',
    canonicalPath: '/tracker',
  },
  premium: {
    title: 'DivyaGranth Plans — ₹20 Trial, ₹50 Starter, ₹99 Monthly & ₹299 AI Jyotish Pro | DivyaGranth',
    description:
      'Choose affordable devotional & AI Jyotish plans starting at ₹20 (7-Day Trial) and ₹99/month Ad-Free with Razorpay.',
    keywords: 'DivyaGranth Premium, Bhakti App Plans, AI Jyotish Pro Plan, DivyaGranth',
    canonicalPath: '/plans',
  },
  notes: {
    title: 'मेरे भक्ति नोट्स एवं वॉइस नोट्स | My Saved Reading Notes | DivyaGranth',
    description: 'View, search, voice-dictate, and download all your saved scripture reading notes.',
    keywords: 'Reading Notes, Voice Notes Hindi, Granth Notes, DivyaGranth',
    canonicalPath: '/notes',
  },
  personal: {
    title: 'व्यक्तिगत PDF पुस्तकालय | Personal PDF Reader with AI Explain | DivyaGranth',
    description: 'Upload and read your personal devotional PDFs with bookmarks, notes, and AI shloka explanation.',
    keywords: 'Personal PDF Reader, AI Book Explainer, Hindi PDF Reader, DivyaGranth',
    canonicalPath: '/personal',
  },
  profile: {
    title: 'प्रोफ़ाइल, क्रेडिट ट्रैकर एवं रेफरल | Profile & AI Credit Wallet | DivyaGranth',
    description: 'Manage your DivyaGranth profile, AI Credit Tracker, and 10+25 Referral rewards.',
    keywords: 'DivyaGranth Profile, AI Credit Tracker, Bhakti Referral, DivyaGranth',
    canonicalPath: '/profile',
  },
  admin: {
    title: 'Admin Portal | DivyaGranth',
    description: 'DivyaGranth Admin Portal.',
    keywords: 'DivyaGranth Admin',
    canonicalPath: '/admin',
  },
};

export function applySeoMeta(meta: SeoMeta) {
  document.title = meta.title;
  const setMeta = (selector: string, attr: string, val: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  const canonicalUrl = `https://divyagranth.vibears.in${meta.canonicalPath}`;
  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[name="keywords"]', 'content', meta.keywords);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:url"]', 'content', canonicalUrl);
  setMeta('link[rel="canonical"]', 'href', canonicalUrl);
}
