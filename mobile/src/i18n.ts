import React, { createContext, useContext, useState } from 'react';

export type AppLanguage = 'en' | 'hi' | 'mr' | 'gu' | 'ta' | 'te' | 'bn';

export const MOBILE_LANGUAGES: Array<{ code: AppLanguage; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
];

const DICT: Record<
  AppLanguage,
  {
    dailyShloka: string;
    dailyShlokaMeaning: string;
    learningStreak: string;
    streakSubtitle: string;
    chooseLanguage: string;
    profileTitle: string;
    profileSubtitle: string;
    tabHome: string;
    tabGranth: string;
    tabCreate: string;
    tabBhajan: string;
    tabProfile: string;
  }
> = {
  en: {
    dailyShloka: 'DAILY SHLOKA',
    dailyShlokaMeaning:
      'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
    learningStreak: 'LEARNING STREAK',
    streakSubtitle: 'Open Granth to read Aarti, Chalisa, Mantra, and Spiritual Books.',
    chooseLanguage: 'App Language',
    profileTitle: 'Devotee Profile & Settings',
    profileSubtitle: 'Personal PDFs, AI Credits, Subscription & Language Settings.',
    tabHome: 'Home',
    tabGranth: 'Granth',
    tabCreate: 'Create',
    tabBhajan: 'Bhajan',
    tabProfile: 'Profile',
  },
  hi: {
    dailyShloka: 'आज का श्लोक',
    dailyShlokaMeaning:
      'तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं।',
    learningStreak: 'दैनिक अभ्यास',
    streakSubtitle: 'आरती, चालीसा, मंत्र और आध्यात्मिक पुस्तकें पढ़ने के लिए ग्रंथ खोलें।',
    chooseLanguage: 'ऐप भाषा चुनें',
    profileTitle: 'प्रोफ़ाइल और सेटिंग्स',
    profileSubtitle: 'व्यक्तिगत PDF, AI क्रेडिट, सदस्यता और भाषा सेटिंग्स।',
    tabHome: 'होम',
    tabGranth: 'ग्रंथ',
    tabCreate: 'सृजन',
    tabBhajan: 'भजन',
    tabProfile: 'प्रोफ़ाइल',
  },
  mr: {
    dailyShloka: 'आजचा श्लोक',
    dailyShlokaMeaning: 'तुझा अधिकार फक्त कर्म करण्यावर आहे, फळावर नाही.',
    learningStreak: 'दैनिक सराव',
    streakSubtitle: 'आरती, चालीसा, मंत्र आणि ग्रंथ वाचण्यासाठी ग्रंथालय उघडा.',
    chooseLanguage: 'भाषा निवडा',
    profileTitle: 'प्रोफाइल आणि सेटिंग्ज',
    profileSubtitle: 'वैयक्तिक PDF, AI क्रेडिट्स आणि भाषा सेटिंग्ज.',
    tabHome: 'मुख्य',
    tabGranth: 'ग्रंथ',
    tabCreate: 'निर्मिती',
    tabBhajan: 'भजन',
    tabProfile: 'प्रोफाइल',
  },
  gu: {
    dailyShloka: 'આજનો શ્લોક',
    dailyShlokaMeaning: 'તમારો અધિકાર માત્ર કર્મ કરવાનો છે, તેના ફળ પર નહીં.',
    learningStreak: 'દૈનિક અભ્યાસ',
    streakSubtitle: 'આરતી, ચાલીસા, મંત્ર અને ગ્રંથો વાંચવા માટે ગ્રંથાલય ખોલો.',
    chooseLanguage: 'ભાષા પસંદ કરો',
    profileTitle: 'પ્રોફાઇલ અને સેટિંગ્સ',
    profileSubtitle: 'વ્યક્તિગત PDF, AI ક્રેડિટ્સ અને ભાષા સેટિંગ્સ.',
    tabHome: 'હોમ',
    tabGranth: 'ગ્રંથ',
    tabCreate: 'સર્જન',
    tabBhajan: 'ભજન',
    tabProfile: 'પ્રોફાઇલ',
  },
  ta: {
    dailyShloka: 'இன்றைய ஸ்லோகம்',
    dailyShlokaMeaning: 'கடமையைச் செய்வதே உன் உரிமை, பலனில் அல்ல.',
    learningStreak: 'தினசரி வாசிப்பு',
    streakSubtitle: 'ஆரத்தி, மந்திரம் மற்றும் நூல்களைப் படிக்க நூலகத்தைத் திறக்கவும்.',
    chooseLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    profileTitle: 'சுயவிவரம் & அமைப்புகள்',
    profileSubtitle: 'தனிப்பட்ட PDF, AI கிரெடிட்கள் மற்றும் மொழி அமைப்புகள்.',
    tabHome: 'முகப்பு',
    tabGranth: 'நூல்கள்',
    tabCreate: 'உருவாக்கு',
    tabBhajan: 'பஜனை',
    tabProfile: 'சுயவிவரம்',
  },
  te: {
    dailyShloka: 'నేటి శ్లోకం',
    dailyShlokaMeaning: 'కర్మ చేయడం మాత్రమే నీ బాధ్యత, ఫలితంపై కాదు.',
    learningStreak: 'రోజువారీ సాధన',
    streakSubtitle: 'హారతి, చాలీసా, మంత్రాలు చదవడానికి గ్రంథాలయాన్ని తెరవండి.',
    chooseLanguage: 'యాప్ భాష',
    profileTitle: 'ప్రొఫైల్ & సెట్టింగ్స్',
    profileSubtitle: 'వ్యక్తిగత PDFలు, AI క్రెడిట్స్ మరియు భాషా సెట్టింగ్స్.',
    tabHome: 'హోమ్',
    tabGranth: 'గ్రంథాలు',
    tabCreate: 'సృష్టించు',
    tabBhajan: 'భజన',
    tabProfile: 'ప్రొఫైల్',
  },
  bn: {
    dailyShloka: 'আজকের শ্লোক',
    dailyShlokaMeaning: 'কর্মেই তোমার অধিকার, ফলের ওপর কখনোই নয়।',
    learningStreak: 'দৈনিক পাঠ',
    streakSubtitle: 'আরতি, চালিসা, মন্ত্র ও গ্রন্থ পড়তে গ্রন্থাগার খুলুন।',
    chooseLanguage: 'অ্যাপের ভাষা',
    profileTitle: 'প্রোফাইল ও সেটিংস',
    profileSubtitle: 'ব্যক্তিগত PDF, AI ক্রেডিট এবং ভাষা সেটিংস।',
    tabHome: 'হোম',
    tabGranth: 'গ্রন্থ',
    tabCreate: 'তৈরি',
    tabBhajan: 'ভজন',
    tabProfile: 'প্রোফাইল',
  },
};

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: (typeof DICT)['en'];
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: DICT.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<AppLanguage>('en');
  return React.createElement(
    LanguageContext.Provider,
    { value: { lang, setLang, t: DICT[lang] } },
    children,
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
