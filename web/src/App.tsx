import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Category,
  CreditTrackerInfo,
  DocumentItem,
  getWebToken,
  HighlightItem,
  HomeDailyContent,
  ReadingNote,
  ReferralSummary,
  setWebToken,
  webApi,
} from './api';
import { AdBanner } from './components/AdBanner';
import type { ReaderTheme } from './components/DevotionalPdfReader';
import { FloatingAstroChat } from './components/FloatingAstroChat';
import { GoogleSignInButton } from './components/GoogleSignInButton';
import {
  AppLanguage,
  getStoredLanguage,
  LANGUAGE_OPTIONS,
  setStoredLanguage,
  TRANSLATIONS,
} from './i18n';
import { applySeoMeta, buildLocalizedPath, CATEGORY_SEO, PAGE_SEO, stripLangPrefix } from './seo';
import { getPageCopy } from './pageI18n';

const BhajanPlayer = React.lazy(() => import('./components/BhajanPlayer').then((m) => ({ default: m.BhajanPlayer })));
const DevotionalPdfReader = React.lazy(() =>
  import('./components/DevotionalPdfReader').then((m) => ({ default: m.DevotionalPdfReader })),
);
const JyotishStudio = React.lazy(() => import('./components/JyotishStudio').then((m) => ({ default: m.JyotishStudio })));
const LearningTracker = React.lazy(() =>
  import('./components/LearningTracker').then((m) => ({ default: m.LearningTracker })),
);
const PremiumPlans = React.lazy(() => import('./components/PremiumPlans').then((m) => ({ default: m.PremiumPlans })));
const QuoteStudio = React.lazy(() => import('./components/QuoteStudio').then((m) => ({ default: m.QuoteStudio })));
const RashifalDetailPage = React.lazy(() =>
  import('./components/RashifalDetailPage').then((m) => ({ default: m.RashifalDetailPage })),
);

type Page =
  | 'home'
  | 'granth'
  | 'personal'
  | 'create'
  | 'bhajan'
  | 'jyotish'
  | 'rashifal'
  | 'tracker'
  | 'notes'
  | 'premium'
  | 'admin'
  | 'reader'
  | 'profile';

interface ActiveBook {
  id: string;
  title: string;
  bookType: 'admin' | 'personal';
  pdfUrl: string;
}

export function App() {
  const [appLang, setAppLang] = useState<AppLanguage>(getStoredLanguage);
  const t = TRANSLATIONS[appLang];

  const [page, setPage] = useState<Page>('home');
  const [selectedRashiSlug, setSelectedRashiSlug] = useState('aries');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState<{
    email: string;
    fullName: string;
    roles?: string[];
    credits: { explanationCredits: number; imageCredits: number } | null;
  } | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [creditTracker, setCreditTracker] = useState<CreditTrackerInfo | null>(null);
  const [demoSecondsLeft, setDemoSecondsLeft] = useState<number | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [homeContent, setHomeContent] = useState<HomeDailyContent | null>(null);
  const [selectedCat, setSelectedCat] = useState<string>('');
  const [pendingCatSlug, setPendingCatSlug] = useState<string | null>(null);
  const [pageStats, setPageStats] = useState<{ totalViews: number; todayViews: number; liveUsers: number } | null>(null);
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [language, setLanguage] = useState<string>('');
  const [search, setSearch] = useState('');
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Reader state
  const [activeBook, setActiveBook] = useState<ActiveBook | null>(null);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('cream');
  const darkReader = readerTheme === 'dark';
  const [currentPage, setCurrentPage] = useState(1);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [highlights, setHighlights] = useState<HighlightItem[]>([]);
  const [notes, setNotes] = useState<ReadingNote[]>([]);
  const [allNotes, setAllNotes] = useState<ReadingNote[]>([]);
  const [allNotesLoading, setAllNotesLoading] = useState(false);
  const [notesSearch, setNotesSearch] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [isRecordingNote, setIsRecordingNote] = useState(false);
  const [voiceNoteLang, setVoiceNoteLang] = useState<'hi-IN' | 'en-IN' | 'mr-IN' | 'gu-IN' | 'ta-IN' | 'te-IN' | 'bn-IN'>(
    appLang === 'en' ? 'hi-IN' : (`${appLang}-IN` as 'hi-IN' | 'mr-IN' | 'gu-IN' | 'ta-IN' | 'te-IN' | 'bn-IN'),
  );
  const speechRecRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const noteBaseTextRef = useRef('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // AI Explain & Translate state
  const [selectedText, setSelectedText] = useState('');
  const [aiLang, setAiLang] = useState<'hi' | 'en' | 'hinglish'>(appLang === 'en' ? 'en' : 'hi');
  const [aiOutput, setAiOutput] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAudioUrl, setAiAudioUrl] = useState<string | null>(null);
  const [aiAudioLoading, setAiAudioLoading] = useState(false);

  // Auth form & modal
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [welcomeOfferOpen, setWelcomeOfferOpen] = useState(() => {
    return !localStorage.getItem('bhakti_welcome_seen') && !getWebToken();
  });
  const [isRegister, setIsRegister] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [authInfoMsg, setAuthInfoMsg] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [referralSummary, setReferralSummary] = useState<ReferralSummary | null>(null);
  const [shareDraft, setShareDraft] = useState<{
    quote: string;
    source: string;
    docId?: string;
    page?: number;
    shortCode?: string;
    shortLoading?: boolean;
    dirty?: boolean;
  } | null>(null);
  const [sharedLandingQuote, setSharedLandingQuote] = useState<{
    quote: string;
    source: string;
    docId?: string;
    page?: number;
  } | null>(null);

  function pushLocalizedPath(basePath: string, langOverride?: AppLanguage) {
    const targetPath = buildLocalizedPath(basePath, langOverride || appLang);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  }

  function changeAppLanguage(nextLang: AppLanguage) {
    setAppLang(nextLang);
    setStoredLanguage(nextLang);
    if (nextLang === 'en') setAiLang('en');
    else if (nextLang === 'hi') setAiLang('hi');
    const { basePath } = stripLangPrefix(window.location.pathname);
    pushLocalizedPath(basePath, nextLang);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam && !getWebToken()) {
      setReferralCodeInput(refParam.toUpperCase());
      setIsRegister(true);
      setAuthModalOpen(true);
    }

    const resetParam = params.get('resetToken');
    if (resetParam && resetParam.trim()) {
      setResetTokenInput(resetParam.trim());
      setAuthMode('reset');
      setAuthModalOpen(true);
      setWelcomeOfferOpen(false);
    }

    const syncRouteFromPathname = (pathname: string) => {
      const { lang: urlLang, basePath: cleanPath } = stripLangPrefix(pathname);
      if (urlLang) {
        setAppLang(urlLang);
        setStoredLanguage(urlLang);
      }
      const rashiMatch = cleanPath.match(/^\/rashifal\/([a-z-]+)$/i);
      if (rashiMatch?.[1]) {
        setSelectedRashiSlug(rashiMatch[1].toLowerCase());
        setPage('rashifal');
        setWelcomeOfferOpen(false);
        return;
      }
      const catMatch = cleanPath.match(/^\/category\/([a-z0-9-]+)$/i);
      if (catMatch?.[1]) {
        setPendingCatSlug(catMatch[1].toLowerCase());
        setPage('granth');
        setWelcomeOfferOpen(false);
        return;
      }
      const routeToPage: Record<string, Page> = {
        '/': 'home',
        '/granths': 'granth',
        '/jyotish': 'jyotish',
        '/quote-studio': 'create',
        '/bhajan': 'bhajan',
        '/tracker': 'tracker',
        '/plans': 'premium',
        '/notes': 'notes',
        '/personal': 'personal',
        '/profile': 'profile',
        '/admin': 'admin',
      };
      if (routeToPage[cleanPath]) {
        setPage(routeToPage[cleanPath]);
        if (cleanPath === '/granths') {
          setSelectedCat('');
          setPendingCatSlug(null);
        }
        if (cleanPath !== '/') {
          setWelcomeOfferOpen(false);
        }
      }
    };

    syncRouteFromPathname(window.location.pathname);
    const onPopState = () => syncRouteFromPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);

    const pathMatch = window.location.pathname.match(/^\/q\/([A-Za-z0-9]+)\/?$/);
    const shortCodeParam = pathMatch?.[1] || params.get('q')?.trim();
    if (shortCodeParam) {
      setWelcomeOfferOpen(false);
      webApi
        .getSharedQuote(shortCodeParam)
        .then((sq) => {
          setSharedLandingQuote({
            quote: sq.quote,
            source: sq.source,
            docId: sq.docId || undefined,
            page: sq.pageNumber || 1,
          });
        })
        .catch(() => {
          showToast('Shared quote link not found or expired.');
        });
    } else {
      const quoteParam = params.get('quote');
      if (quoteParam && quoteParam.trim()) {
        const pageParam = Number(params.get('page') || '1');
        setSharedLandingQuote({
          quote: quoteParam.trim(),
          source: params.get('source')?.trim() || 'DivyaGranth',
          docId: params.get('doc')?.trim() || undefined,
          page: Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1,
        });
        setWelcomeOfferOpen(false);
      }
    }

    webApi.getCategories().then(setCategories).catch(() => {});
    webApi.getHomeContent().then(setHomeContent).catch(() => {});
    if (getWebToken()) {
      webApi
        .getProfile()
        .then((p) => {
          setUser(p);
          return Promise.all([
            webApi.getReferrals().then(setReferralSummary),
            webApi.getSubscriptionStatus().then((s) => setIsPremium(Boolean(s.isAdFree))).catch(() => {}),
            webApi.getAiCredits().then(setCreditTracker).catch(() => {}),
          ]);
        })
        .catch((err) => {
          const msg = err instanceof Error ? err.message.toLowerCase() : '';
          if (msg.includes('401') || msg.includes('expired') || msg.includes('invalid') || msg.includes('unauthorized')) {
            setWebToken(null);
          }
        });
    }
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!pendingCatSlug || categories.length === 0) return;
    const match = categories.find((c) => c.slug.toLowerCase() === pendingCatSlug);
    if (match) {
      setSelectedCat(match.id);
    }
    setPendingCatSlug(null);
  }, [pendingCatSlug, categories]);

  useEffect(() => {
    if (sharedLandingQuote) {
      applySeoMeta(
        {
          title: `“${sharedLandingQuote.quote.slice(0, 48)}...” — ${sharedLandingQuote.source} | DivyaGranth`,
          description: `${sharedLandingQuote.quote.slice(0, 140)} — Read & share sacred quotes on DivyaGranth.`,
          keywords: 'DivyaGranth quote, Bhagavad Gita shloka, Hindi motivational quote, Sanatan Dharma',
          canonicalPath: stripLangPrefix(window.location.pathname).basePath || '/',
        },
        appLang,
      );
      return;
    }

    if (page === 'reader' && activeBook) {
      applySeoMeta(
        {
          title: `${activeBook.title} (Page ${currentPage}) | DivyaGranth`,
          description: `Read ${activeBook.title} online in Hindi & English with AI explanation & voice notes on DivyaGranth.`,
          keywords: `${activeBook.title}, DivyaGranth PDF reader, Hindi Granth online`,
          canonicalPath: '/granths',
        },
        appLang,
      );
      return;
    }

    if (page === 'rashifal') {
      const capSign = selectedRashiSlug.charAt(0).toUpperCase() + selectedRashiSlug.slice(1);
      applySeoMeta(
        {
          title: `${capSign} Rashifal Today & Next 7 Days (${capSign} राशिफल) | DivyaGranth`,
          description: `Read detailed ${capSign} Rashifal for today and next 7 days (Career, Love, Health, Lucky Color, Number & Vedic Mantra) in Hindi & English on DivyaGranth.`,
          keywords: `${capSign} Rashifal today, ${capSign} राशिफल, Aaj ka ${capSign} rashifal, weekly ${capSign} horoscope, DivyaGranth`,
          canonicalPath: `/rashifal/${selectedRashiSlug}`,
        },
        appLang,
      );
      return;
    }

    if (page === 'granth' && selectedCat) {
      const activeCat = categories.find((c) => c.id === selectedCat);
      if (activeCat && CATEGORY_SEO[activeCat.slug]) {
        applySeoMeta(CATEGORY_SEO[activeCat.slug], appLang);
        return;
      }
    }

    applySeoMeta(PAGE_SEO[page] || PAGE_SEO.home, appLang);
  }, [page, activeBook, currentPage, sharedLandingQuote, selectedRashiSlug, selectedCat, categories, appLang]);

  useEffect(() => {
    let vid = localStorage.getItem('dg_visitor_id');
    if (!vid) {
      vid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('dg_visitor_id', vid);
    }
    webApi
      .recordPageView(vid, window.location.pathname)
      .then(setPageStats)
      .catch(() => {});
  }, [page, selectedCat, selectedRashiSlug]);

  useEffect(() => {
    if (user?.email?.toLowerCase() !== 'demo@bhaktiapp.local') {
      setDemoSecondsLeft(null);
      localStorage.removeItem('dg_demo_expires_at');
      return;
    }

    let expiresAt = Number(localStorage.getItem('dg_demo_expires_at') || '0');
    if (!expiresAt || expiresAt < Date.now()) {
      expiresAt = Date.now() + 10 * 60 * 1000;
      localStorage.setItem('dg_demo_expires_at', String(expiresAt));
    }

    const updateTimer = () => {
      const left = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setDemoSecondsLeft(left);
      if (left <= 0) {
        setWebToken(null);
        setUser(null);
        setIsPremium(false);
        setCreditTracker(null);
        localStorage.removeItem('dg_demo_expires_at');
        setPage('home');
        showToast('Demo session ended (10 min limit). Create a free account to continue!');
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [user?.email]);

  useEffect(() => {
    webApi
      .getDocuments({
        categoryId: selectedCat || undefined,
        language: language || undefined,
        q: search.trim() || undefined,
      })
      .then((res) => setDocuments(res.items))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load library'));
  }, [selectedCat, language, search]);

  // Active reading session timer (pauses when tab is hidden or reader is closed)
  useEffect(() => {
    if (page !== 'reader' || !activeBook || !getWebToken()) return;
    let activeSeconds = 0;
    const sessionStart = Date.now();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        activeSeconds += 5;
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      if (activeSeconds >= 10) {
        webApi
          .recordReadingSession({
            bookType: activeBook.bookType,
            bookId: activeBook.id,
            durationSeconds: activeSeconds,
            pagesRead: Math.max(1, currentPage),
            startedAt: new Date(sessionStart).toISOString(),
            endedAt: new Date().toISOString(),
          })
          .catch(() => {});
      }
    };
  }, [page, activeBook?.id]);

  async function openAdminBook(doc: DocumentItem) {
    setError(null);
    try {
      const { viewUrl } = await webApi.getViewUrl(doc.id);
      setActiveBook({ id: doc.id, title: doc.title, bookType: 'admin', pdfUrl: viewUrl });
      setCurrentPage(1);
      setAiOutput(null);
      setPage('reader');
      if (getWebToken()) {
        const [bms, nts, hls] = await Promise.all([
          webApi.getBookmarks(doc.id),
          webApi.getNotes(doc.id),
          webApi.getHighlights(doc.id),
        ]);
        setBookmarks(bms);
        setNotes(nts);
        setHighlights(hls);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open document');
    }
  }

  function openPersonalPdf(file: File) {
    const blobUrl = URL.createObjectURL(file);
    setActiveBook({
      id: `local-${file.name}`,
      title: file.name,
      bookType: 'personal',
      pdfUrl: blobUrl,
    });
    setCurrentPage(1);
    setAiOutput(null);
    setPage('reader');
  }

  async function handleAddBookmark() {
    if (!activeBook) return;
    if (!getWebToken()) {
      setError('Please sign in to save bookmarks to the cloud.');
      setAuthModalOpen(true);
      return;
    }
    try {
      const bm = await webApi.addBookmark({
        bookType: activeBook.bookType,
        bookId: activeBook.id,
        pageNumber: currentPage,
        label: `Page ${currentPage}`,
      });
      setBookmarks((prev) => [...prev.filter((b) => b.pageNumber !== bm.pageNumber), bm]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to bookmark');
    }
  }

  function stopVoiceNote() {
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // ignore stop errors
      }
      speechRecRef.current = null;
    }
    setIsRecordingNote(false);
  }

  function toggleVoiceNote() {
    if (isRecordingNote) {
      stopVoiceNote();
      return;
    }

    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
      onerror: ((ev: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) {
      setError('Voice note dictation is supported in Chrome, Edge, and Safari.');
      return;
    }

    setError(null);
    noteBaseTextRef.current = noteInput.trim();
    const rec = new Recognition();
    rec.lang = voiceNoteLang;
    rec.interimResults = true;
    rec.continuous = true;

    rec.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + ' ';
      }
      const combined = [noteBaseTextRef.current, transcript.trim()].filter(Boolean).join(' ');
      setNoteInput(combined);
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed') {
        setError('Microphone permission denied. Please allow mic access to record a voice note.');
      } else if (ev.error && ev.error !== 'no-speech' && ev.error !== 'aborted') {
        setError(`Voice note error: ${ev.error}`);
      }
      setIsRecordingNote(false);
      speechRecRef.current = null;
    };

    rec.onend = () => {
      setIsRecordingNote(false);
      speechRecRef.current = null;
    };

    speechRecRef.current = rec;
    try {
      rec.start();
      setIsRecordingNote(true);
    } catch {
      setIsRecordingNote(false);
      speechRecRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      if (speechRecRef.current) {
        try {
          speechRecRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    stopVoiceNote();
    if (!activeBook || !noteInput.trim()) return;
    if (!getWebToken()) {
      setError('Please sign in to save reading notes.');
      setAuthModalOpen(true);
      return;
    }
    try {
      const note = await webApi.addNote({
        bookType: activeBook.bookType,
        bookId: activeBook.id,
        pageNumber: currentPage,
        content: noteInput.trim(),
      });
      setNotes((prev) => [note, ...prev]);
      setAllNotes((prev) => [{ ...note, bookTitle: activeBook.title }, ...prev]);
      setNoteInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note');
    }
  }

  async function loadAllNotes() {
    if (!getWebToken()) return;
    setAllNotesLoading(true);
    try {
      const list = await webApi.getAllNotes();
      setAllNotes(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setAllNotesLoading(false);
    }
  }

  async function handleDeleteNote(id: string) {
    if (!getWebToken()) return;
    try {
      await webApi.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      setAllNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Note deleted');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
    }
  }

  function downloadNotesAsFile(list: ReadingNote[], prefix: string) {
    if (list.length === 0) {
      showToast('No notes to download yet');
      return;
    }
    const body = list
      .map((n, idx) => {
        const header = `${idx + 1}. ${n.bookTitle ? `${n.bookTitle} — ` : ''}Page ${n.pageNumber}`;
        const dateStr = n.createdAt ? ` (${new Date(n.createdAt).toLocaleString()})` : '';
        return `${header}${dateStr}\n${n.content}`;
      })
      .join('\n\n---\n\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prefix.replace(/[\\/:*?"<>|]/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  }

  async function generateShortLink(draft: {
    quote: string;
    source: string;
    docId?: string;
    page?: number;
  }): Promise<string | undefined> {
    setShareDraft((prev) => (prev ? { ...prev, shortLoading: true } : prev));
    try {
      const res = await webApi.createSharedQuote({
        quote: draft.quote.trim().slice(0, 1800),
        source: draft.source.trim() || 'DivyaGranth',
        docId: draft.docId,
        pageNumber: draft.page,
      });
      setShareDraft((prev) =>
        prev ? { ...prev, shortCode: res.code, shortLoading: false, dirty: false } : prev,
      );
      return res.code;
    } catch {
      setShareDraft((prev) => (prev ? { ...prev, shortLoading: false } : prev));
      return undefined;
    }
  }

  function openShareQuote(quote: string, source: string, docId?: string, pageNum?: number) {
    const initial = {
      quote: quote.trim().slice(0, 1200),
      source: source.trim() || 'DivyaGranth',
      docId,
      page: pageNum,
      shortLoading: true,
      dirty: false,
    };
    setShareDraft(initial);
    void generateShortLink(initial);
  }

  function buildShareUrl(draft: {
    quote: string;
    source: string;
    docId?: string;
    page?: number;
    shortCode?: string;
  }): string {
    if (draft.shortCode) {
      return `${window.location.origin}/q/${draft.shortCode}`;
    }
    const url = new URL(window.location.origin);
    url.searchParams.set('quote', draft.quote.trim().slice(0, 600));
    if (draft.source.trim()) url.searchParams.set('source', draft.source.trim());
    if (draft.docId) url.searchParams.set('doc', draft.docId);
    if (draft.page && draft.page > 0) url.searchParams.set('page', String(draft.page));
    return url.toString();
  }

  async function handleSelectTextAction(
    text: string,
    action: 'explain' | 'translate' | 'highlight' | 'copy' | 'share',
  ) {
    if (!text.trim()) return;
    if (action === 'copy') {
      await navigator.clipboard?.writeText(text);
      showToast('Copied text to clipboard!');
      return;
    }
    if (action === 'share') {
      const source = activeBook ? `${activeBook.title} (Page ${currentPage})` : 'DivyaGranth';
      openShareQuote(
        text,
        source,
        activeBook?.bookType === 'admin' ? activeBook.id : undefined,
        activeBook?.bookType === 'admin' ? currentPage : undefined,
      );
      return;
    }
    setSelectedText(text);
    if (action === 'highlight') {
      if (!activeBook) return;
      if (!getWebToken()) {
        setError('Please sign in to save highlights.');
        setAuthModalOpen(true);
        return;
      }
      try {
        const hl = await webApi.addHighlight({
          bookType: activeBook.bookType,
          bookId: activeBook.id,
          pageNumber: currentPage,
          selectedText: text.trim().slice(0, 1500),
        });
        setHighlights((prev) => [hl, ...prev]);
        showToast(`Highlighted on Page ${currentPage}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save highlight');
      }
      return;
    }
    if (action === 'explain' || action === 'translate') {
      if (!getWebToken()) {
        setError('Please sign in to use AI Explain Simply.');
        setAuthModalOpen(true);
        return;
      }
      setError(null);
      setAiLoading(true);
      try {
        const res =
          action === 'explain'
            ? await webApi.explainText({
                text: text.trim(),
                language: aiLang,
                contextTitle: activeBook?.title,
              })
            : await webApi.translateText({
                text: text.trim(),
                targetLanguage: aiLang,
              });
        setAiOutput(res.output);
        const refreshed = await webApi.getProfile();
        setUser(refreshed);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'AI request failed');
      } finally {
        setAiLoading(false);
      }
    }
  }

  async function handleAI(mode: 'explain' | 'translate') {
    if (!selectedText.trim()) {
      setError('Paste or enter a shloka / passage to explain or translate.');
      return;
    }
    if (!getWebToken()) {
      setError('Please sign in to use AI Explain Simply.');
      setAuthModalOpen(true);
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const res =
        mode === 'explain'
          ? await webApi.explainText({
              text: selectedText.trim(),
              language: aiLang,
              contextTitle: activeBook?.title,
            })
          : await webApi.translateText({
              text: selectedText.trim(),
              targetLanguage: aiLang,
            });
      setAiOutput(res.output);
      const refreshed = await webApi.getProfile();
      setUser(refreshed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI request failed');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setError(null);
    try {
      const res = await webApi.googleLogin({
        idToken,
        ...(referralCodeInput.trim() ? { referralCode: referralCodeInput.trim() } : {}),
      });
      setWebToken(res.accessToken);
      const [profile, refs] = await Promise.all([webApi.getProfile(), webApi.getReferrals()]);
      setUser(profile);
      setReferralSummary(refs);
      setAuthModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed');
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = isRegister
        ? await webApi.register({
            email,
            password,
            fullName,
            ...(referralCodeInput.trim() ? { referralCode: referralCodeInput.trim() } : {}),
          })
        : await webApi.login({ email, password });
      setWebToken(res.accessToken);
      const [profile, refs] = await Promise.all([webApi.getProfile(), webApi.getReferrals()]);
      setUser(profile);
      setReferralSummary(refs);
      setAuthModalOpen(false);
      if (activeBook) {
        const [bms, nts] = await Promise.all([
          webApi.getBookmarks(activeBook.id),
          webApi.getNotes(activeBook.id),
        ]);
        setBookmarks(bms);
        setNotes(nts);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  }

  return (
    <div className={darkReader && page === 'reader' ? 'reader-dark' : ''}>
      <header className="topbar">
        <div
          className="brand"
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
          onClick={() => {
            setPage('home');
            setMoreMenuOpen(false);
            setProfileMenuOpen(false);
            pushLocalizedPath('/');
          }}
        >
          <span>{t.brand}</span>
          <span
            className="brand-badge"
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 999,
              background: 'rgba(229, 138, 36, 0.25)',
              border: '1px solid rgba(255, 214, 138, 0.45)',
              color: '#FFD68A',
              letterSpacing: 0.5,
            }}
          >
            AI × JYOTISH 3D
          </span>
        </div>
        <nav className="nav-links" style={{ position: 'relative' }}>
          <button
            className={`nav-pill nav-home-pill ${page === 'home' ? 'active' : ''}`}
            onClick={() => {
              setPage('home');
              setMoreMenuOpen(false);
              setProfileMenuOpen(false);
              pushLocalizedPath('/');
            }}
          >
            {t.navHome}
          </button>
          <button
            className={`nav-pill ${page === 'granth' ? 'active' : ''}`}
            onClick={() => {
              setPage('granth');
              setSelectedCat('');
              setMoreMenuOpen(false);
              setProfileMenuOpen(false);
              pushLocalizedPath('/granths');
            }}
          >
            {t.navGranth}
          </button>
          <button
            className={`nav-pill ${page === 'jyotish' ? 'active' : ''}`}
            onClick={() => {
              setPage('jyotish');
              setMoreMenuOpen(false);
              setProfileMenuOpen(false);
              pushLocalizedPath('/jyotish');
            }}
          >
            {t.navJyotish}
          </button>
          {activeBook && (
            <button
              className={`nav-pill ${page === 'reader' ? 'active' : ''}`}
              onClick={() => {
                setPage('reader');
                setMoreMenuOpen(false);
                setProfileMenuOpen(false);
              }}
            >
              {t.navReader}
            </button>
          )}

          <select
            aria-label={t.preferredLangLabel}
            value={appLang}
            onChange={(e) => changeAppLanguage(e.target.value as AppLanguage)}
            style={{
              width: 'auto',
              maxWidth: 112,
              padding: '5px 8px',
              borderRadius: 999,
              background: 'rgba(255,249,239,0.15)',
              color: '#FFF9EF',
              border: '1px solid rgba(255,249,239,0.35)',
              fontWeight: 600,
              fontSize: 12,
            }}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code} style={{ color: '#30251F' }}>
                {opt.nativeLabel}
              </option>
            ))}
          </select>

          <div style={{ position: 'relative' }}>
            {(() => {
              const isAdminRole = Boolean(user?.roles?.some((r) => r !== 'USER'));
              const initial = user ? (user.fullName || user.email || 'U').slice(0, 1).toUpperCase() : '👤';
              return (
                <>
                  <button
                    type="button"
                    aria-label="Account & Menu"
                    className={`nav-pill ${['profile', 'create', 'bhajan', 'premium', 'personal', 'tracker', 'notes', 'admin'].includes(page) ? 'active' : ''}`}
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setProfileMenuOpen((o) => !o);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 10px 4px 5px',
                      background: user ? 'rgba(229, 138, 36, 0.28)' : 'rgba(255, 249, 239, 0.14)',
                      borderColor: user ? '#FFD68A' : 'rgba(255, 249, 239, 0.35)',
                    }}
                  >
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: user ? '#E58A24' : 'rgba(255,249,239,0.2)',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {initial}
                    </span>
                    <span className="profile-name-label">
                      {user ? user.fullName.split(' ')[0] : t.navSignIn}
                    </span>
                    <span style={{ fontSize: 10 }}>▾</span>
                  </button>

                  {profileMenuOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 8px)',
                        width: 265,
                        maxWidth: 'calc(100vw - 24px)',
                        background: '#FFF9EF',
                        color: '#30251F',
                        border: '1px solid #C79A42',
                        borderRadius: 14,
                        boxShadow: '0 16px 38px rgba(48, 37, 31, 0.28)',
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                        zIndex: 1250,
                      }}
                    >
                      {user ? (
                        <div style={{ paddingBottom: 8, borderBottom: '1px solid #EADCC8', marginBottom: 2 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <strong style={{ color: '#722C32', fontSize: 14 }}>{user.fullName}</strong>
                            <span
                              style={{
                                fontSize: 10,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background: isAdminRole ? '#722C32' : '#FEF3C7',
                                color: isAdminRole ? '#FFF9EF' : '#92400E',
                              }}
                            >
                              {isAdminRole ? '🛡️ Admin' : '🙏 User'}
                            </span>
                          </div>
                          <div style={{ fontSize: 11.5, color: '#78695E', marginTop: 2 }}>{user.email}</div>
                          {user.credits && (
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#E58A24', marginTop: 4 }}>
                              ✨ {user.credits.explanationCredits} AI Credits
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn"
                          style={{ marginBottom: 4, fontSize: 13 }}
                          onClick={() => {
                            setProfileMenuOpen(false);
                            setAuthModalOpen(true);
                          }}
                        >
                          🔑 {t.navSignIn} / Register
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('home'); setProfileMenuOpen(false); pushLocalizedPath('/'); }}
                      >
                        🏠 {t.navHome}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('create'); setProfileMenuOpen(false); pushLocalizedPath('/quote-studio'); }}
                      >
                        🎨 {t.navQuoteStudio}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('bhajan'); setProfileMenuOpen(false); pushLocalizedPath('/bhajan'); }}
                      >
                        🎵 {t.navBhajan}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('premium'); setProfileMenuOpen(false); pushLocalizedPath('/plans'); }}
                      >
                        💎 {t.navPremium}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('personal'); setProfileMenuOpen(false); pushLocalizedPath('/personal'); }}
                      >
                        📄 {t.navPersonal}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('tracker'); setProfileMenuOpen(false); pushLocalizedPath('/tracker'); }}
                      >
                        📊 {t.navTracker}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                        onClick={() => { setPage('notes'); setProfileMenuOpen(false); pushLocalizedPath('/notes'); void loadAllNotes(); }}
                      >
                        📝 {t.navNotes}
                      </button>

                      {user && (
                        <>
                          <div style={{ borderTop: '1px solid #EADCC8', margin: '2px 0' }} />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                            onClick={() => { setPage('profile'); setProfileMenuOpen(false); pushLocalizedPath('/profile'); }}
                          >
                            👤 Profile &amp; Credit Tracker
                          </button>
                          {isAdminRole && (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px' }}
                              onClick={() => { setPage('admin'); setProfileMenuOpen(false); pushLocalizedPath('/admin'); }}
                            >
                              🛡️ Admin Section
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ textAlign: 'left', fontSize: 12.5, padding: '6px 10px', color: '#b91c1c' }}
                            onClick={() => {
                              setWebToken(null);
                              setUser(null);
                              setIsPremium(false);
                              setCreditTracker(null);
                              setProfileMenuOpen(false);
                              setPage('home');
                              pushLocalizedPath('/');
                            }}
                          >
                            🚪 {t.signOutBtn}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </nav>
      </header>

      <main className="container">
        <Suspense fallback={<div className="card" style={{ textAlign: 'center', padding: 32 }}>ॐ Loading DivyaGranth...</div>}>
        {demoSecondsLeft !== null && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 10,
              background: 'rgba(229, 138, 36, 0.14)',
              border: '1px solid var(--saffron)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
              fontSize: 13,
            }}
          >
            <span>
              ⏱ <strong>Demo User Session (Free Features):</strong>{' '}
              {String(Math.floor(demoSecondsLeft / 60)).padStart(2, '0')}:
              {String(demoSecondsLeft % 60).padStart(2, '0')} remaining
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => {
                setWebToken(null);
                setUser(null);
                setIsRegister(true);
                setAuthMode('register');
                setAuthModalOpen(true);
              }}
            >
              Create Your Free Account →
            </button>
          </div>
        )}
        {error && <div className="error">{error}</div>}
        {toastMsg && (
          <div
            style={{
              background: '#dcfce7',
              color: '#166534',
              padding: '10px 14px',
              borderRadius: 8,
              marginBottom: 14,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {toastMsg}
          </div>
        )}

        {page === 'home' && (
          <>
            <div className="card">
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>{t.dailyShloka}</div>
              <h2 style={{ color: 'var(--maroon)', marginBottom: 8 }}>
                {homeContent?.dailyShloka?.sanskritText ?? 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।'}
              </h2>
              <p style={{ color: 'var(--muted)', margin: 0 }}>
                {appLang === 'en' || appLang === 'ta' || appLang === 'te'
                  ? homeContent?.dailyShloka?.meaningEn ?? t.dailyShlokaMeaning
                  : homeContent?.dailyShloka?.meaningHi ?? t.dailyShlokaMeaning}
              </p>
              {homeContent?.dailyShloka?.source && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  <div style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 600 }}>
                    — {homeContent.dailyShloka.source}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() =>
                      openShareQuote(
                        homeContent.dailyShloka!.sanskritText,
                        homeContent.dailyShloka!.source || 'Daily Shloka',
                      )
                    }
                  >
                    {t.shareShlokaBtn}
                  </button>
                </div>
              )}
            </div>

            {homeContent?.dailyThought && (
              <div className="card">
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)' }}>
                  {homeContent.dailyThought.title}
                </div>
                <p style={{ margin: '8px 0 0 0', lineHeight: 1.6 }}>{homeContent.dailyThought.body}</p>
              </div>
            )}

            <div className="grid">
              <div className="card">
                <h3 style={{ marginTop: 0 }}>{t.libraryCardTitle}</h3>
                <p style={{ color: 'var(--muted)' }}>{t.libraryCardDesc}</p>
                <button className="btn" onClick={() => { setPage('granth'); pushLocalizedPath('/granths'); }}>
                  {t.openLibraryBtn}
                </button>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>{t.bhajanCardTitle}</h3>
                <p style={{ color: 'var(--muted)' }}>
                  {t.bhajanCardDesc}
                </p>
                <button className="btn" onClick={() => { setPage('bhajan'); pushLocalizedPath('/bhajan'); }}>
                  {t.openBhajanBtn}
                </button>
              </div>
              <div className="card">
                <h3 style={{ marginTop: 0 }}>{t.trackerCardTitle}</h3>
                <p style={{ color: 'var(--muted)' }}>
                  {t.trackerCardDesc}
                </p>
                <button className="btn" onClick={() => { setPage('tracker'); pushLocalizedPath('/tracker'); }}>
                  {t.viewTrackerBtn}
                </button>
              </div>
            </div>

            {homeContent?.festivals && homeContent.festivals.length > 0 && (
              <div className="card">
                <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>{t.upcomingFestivalsTitle}</h3>
                {homeContent.festivals.map((f) => (
                  <div key={f.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <strong>{f.name}</strong>{' '}
                    <span style={{ fontSize: 12, color: 'var(--gold)' }}>
                      ({new Date(f.festivalDate).toLocaleDateString()})
                    </span>
                    {f.description && (
                      <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{f.description}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
            <AdBanner isPremium={isPremium} />
          </>
        )}

        {page === 'granth' && (
          <>
            <h1 style={{ marginTop: 0 }}>{t.libraryTitle}</h1>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <input
                style={{ flex: 1, minWidth: 220 }}
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select style={{ width: 170 }} value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="">{t.allLanguages}</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
                <option value="Sanskrit">Sanskrit (संस्कृतम्)</option>
                <option value="English">English</option>
                <option value="Marathi">Marathi (मराठी)</option>
                <option value="Gujarati">Gujarati (ગુજરાતી)</option>
                <option value="Tamil">Tamil (தமிழ்)</option>
                <option value="Telugu">Telugu (తెలుగు)</option>
                <option value="Bengali">Bengali (বাংলা)</option>
              </select>
            </div>

            <div className="chips">
              <button
                className={`chip ${!selectedCat ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCat('');
                  pushLocalizedPath('/granths');
                }}
              >
                {t.allCategories}
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  className={`chip ${selectedCat === c.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCat(c.id);
                    pushLocalizedPath(`/category/${c.slug}`);
                  }}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {documents.length === 0 ? (
              <div className="card" style={{ color: 'var(--muted)' }}>
                {t.noDocsFound}
              </div>
            ) : (
              <div className="grid">
                {documents.map((doc) => (
                  <div className="card" key={doc.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ color: 'var(--maroon)' }}>{doc.title}</strong>
                      <span className={`badge ${doc.accessType === 'PREMIUM' ? 'premium' : ''}`}>
                        {doc.accessType}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--gold)', marginTop: 4, fontWeight: 600 }}>
                      {doc.category.name} • {doc.language}
                    </div>
                    {doc.description && (
                      <p style={{ fontSize: 13, color: 'var(--muted)' }}>{doc.description}</p>
                    )}
                    <button className="btn" style={{ marginTop: 8 }} onClick={() => openAdminBook(doc)}>
                      {t.readPdfBtn}
                    </button>
                  </div>
                ))}
              </div>
            )}
            <AdBanner isPremium={isPremium} />
          </>
        )}

        {page === 'personal' && (
          <div className="card">
            <h2 style={{ marginTop: 0 }}>{t.personalTitle}</h2>
            <p style={{ color: 'var(--muted)' }}>{t.personalSubtitle}</p>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) openPersonalPdf(file);
              }}
            />
          </div>
        )}

        {page === 'create' && (
          <QuoteStudio
            appLang={appLang}
            initialQuote={selectedText || undefined}
            imageCredits={user?.credits?.imageCredits ?? null}
            onCreditsUpdated={async () => {
              const refreshed = await webApi.getProfile();
              setUser(refreshed);
            }}
            onRequireAuth={() => setAuthModalOpen(true)}
            onShareQuote={(quote, source) => openShareQuote(quote, source || 'DivyaGranth Quote Studio')}
          />
        )}

        {page === 'bhajan' && (
          <>
            <BhajanPlayer appLang={appLang} onRequireAuth={() => setAuthModalOpen(true)} />
            <AdBanner isPremium={isPremium} />
          </>
        )}

        {page === 'jyotish' && (
          <>
            <JyotishStudio
              appLang={appLang}
              onRequireAuth={() => setAuthModalOpen(true)}
              onCreditsUpdated={async () => {
                const refreshed = await webApi.getProfile();
                setUser(refreshed);
              }}
              onOpenRashi={(slug) => {
                setSelectedRashiSlug(slug);
                setPage('rashifal');
                pushLocalizedPath(`/rashifal/${slug}`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <AdBanner isPremium={isPremium} />
          </>
        )}

        {page === 'rashifal' && (
          <>
            <RashifalDetailPage
              appLang={appLang}
              signSlug={selectedRashiSlug}
              onSelectSign={(slug) => {
                setSelectedRashiSlug(slug);
                pushLocalizedPath(`/rashifal/${slug}`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBackToJyotish={() => {
                setPage('jyotish');
                pushLocalizedPath('/jyotish');
              }}
              onShareRashifal={(q, src) => openShareQuote(q, src)}
            />
            <AdBanner isPremium={isPremium} />
          </>
        )}

        {page === 'tracker' && (
          <>
            <LearningTracker appLang={appLang} onRequireAuth={() => setAuthModalOpen(true)} />
            <AdBanner isPremium={isPremium} />
          </>
        )}

        {page === 'notes' && (() => {
          const notesCopy = getPageCopy(appLang).notes;
          return (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div>
                <h2 style={{ margin: 0 }}>{notesCopy.title}</h2>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                  {notesCopy.subtitle}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void loadAllNotes()}
                  disabled={allNotesLoading}
                >
                  {allNotesLoading ? '...' : notesCopy.refreshBtn}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => downloadNotesAsFile(allNotes, 'divyagranth-all-notes')}
                  disabled={allNotes.length === 0}
                >
                  {notesCopy.downloadBtn}
                </button>
              </div>
            </div>

            {!user ? (
              <div style={{ padding: '16px 0', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span>{notesCopy.signInPrompt}</span>
                <button type="button" className="btn btn-secondary" onClick={() => setAuthModalOpen(true)}>
                  {t.navSignIn}
                </button>
              </div>
            ) : (
              <>
                <input
                  placeholder="Search notes by text or book title..."
                  value={notesSearch}
                  onChange={(e) => setNotesSearch(e.target.value)}
                  style={{ marginBottom: 14 }}
                />

                {allNotesLoading ? (
                  <div style={{ color: 'var(--muted)', padding: '12px 0' }}>Loading your notes...</div>
                ) : (
                  (() => {
                    const q = notesSearch.trim().toLowerCase();
                    const filtered = q
                      ? allNotes.filter(
                          (n) =>
                            n.content.toLowerCase().includes(q) ||
                            (n.bookTitle ?? '').toLowerCase().includes(q),
                        )
                      : allNotes;
                    if (filtered.length === 0) {
                      return (
                        <div style={{ color: 'var(--muted)', padding: '16px 0' }}>
                          {allNotes.length === 0
                            ? 'No notes saved yet. Open any Granth and add a text or voice note!'
                            : 'No matching notes found.'}
                        </div>
                      );
                    }
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {filtered.map((n) => (
                          <div
                            key={n.id}
                            style={{
                              padding: 12,
                              borderRadius: 10,
                              border: '1px solid var(--border)',
                              background: 'rgba(255, 249, 239, 0.55)',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--maroon)' }}>
                                📖 {n.bookTitle || 'Sacred Book'} • Page {n.pageNumber}
                              </div>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                {n.createdAt && (
                                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                                    {new Date(n.createdAt).toLocaleDateString()}
                                  </span>
                                )}
                                {n.bookType === 'admin' && n.bookId && (
                                  <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ padding: '4px 8px', fontSize: 12 }}
                                    onClick={async () => {
                                      try {
                                        const { viewUrl } = await webApi.getViewUrl(n.bookId!);
                                        setActiveBook({
                                          id: n.bookId!,
                                          title: n.bookTitle || 'Sacred Book',
                                          bookType: 'admin',
                                          pdfUrl: viewUrl,
                                        });
                                        setCurrentPage(n.pageNumber);
                                        setPage('reader');
                                      } catch (err) {
                                        setError(err instanceof Error ? err.message : 'Unable to open book');
                                      }
                                    }}
                                  >
                                    Open Page
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  style={{ padding: '4px 8px', fontSize: 12, color: '#b71c1c' }}
                                  onClick={() => void handleDeleteNote(n.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            <div style={{ fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                              {n.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()
                )}
              </>
            )}
          </div>
          );
        })()}

        {page === 'premium' && (
          <PremiumPlans
            appLang={appLang}
            userEmail={user?.email}
            onRequireAuth={() => setAuthModalOpen(true)}
            onUpgraded={async () => {
              const refreshed = await webApi.getProfile();
              setUser(refreshed);
            }}
          />
        )}

        {page === 'admin' && (() => {
          const adminPortalUrl =
            window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
              ? 'http://localhost:3002'
              : 'https://admin.divyagranth.vibears.in';
          return (
            <div className="card" style={{ maxWidth: 520, margin: '24px auto', textAlign: 'center' }}>
              <h2 style={{ marginTop: 0, color: 'var(--maroon)' }}>🛡️ DivyaGranth Admin Portal</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
                Admin management is hosted on the dedicated secure Admin Portal.
              </p>
              <a
                className="btn"
                href={adminPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
              >
                Open Admin Portal ↗
              </a>
            </div>
          );
        })()}

        {page === 'reader' && activeBook && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <h2 style={{ margin: 0 }}>{activeBook.title}</h2>
              <button className="btn btn-secondary" onClick={() => setPage('granth')}>
                ← {t.navGranth}
              </button>
            </div>

            <div className="reader-layout">
              <DevotionalPdfReader
                pdfUrl={activeBook.pdfUrl}
                bookTitle={activeBook.title}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                theme={readerTheme}
                onThemeChange={setReaderTheme}
                onBookmarkPage={handleAddBookmark}
                onSelectTextAction={handleSelectTextAction}
              />

              <div>
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>{t.aiTitle}</h3>
                  {user?.credits && (
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                      {t.aiCreditsLeft} <strong>{user.credits.explanationCredits}</strong>
                    </div>
                  )}
                  <textarea
                    rows={4}
                    placeholder={t.aiPlaceholder}
                    value={selectedText}
                    onChange={(e) => setSelectedText(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <select value={aiLang} onChange={(e) => setAiLang(e.target.value as 'hi' | 'en' | 'hinglish')}>
                      <option value="hi">Hindi (हिन्दी)</option>
                      <option value="en">English</option>
                      <option value="hinglish">Hinglish</option>
                    </select>
                    <button className="btn" disabled={aiLoading} onClick={() => handleAI('explain')}>
                      {aiLoading ? '...' : t.explainBtn}
                    </button>
                    <button className="btn btn-secondary" disabled={aiLoading} onClick={() => handleAI('translate')}>
                      {t.translateBtn}
                    </button>
                  </div>
                  {aiOutput && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.5 }}>
                        {aiOutput}
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={aiAudioLoading}
                          onClick={async () => {
                            setAiAudioLoading(true);
                            try {
                              const res = await fetch('/api/v1/tts/speak', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  text: aiOutput.slice(0, 3800),
                                  preset: aiLang === 'en' ? 'english_calm' : 'satsang_male',
                                }),
                              });
                              if (!res.ok) throw new Error('Audio failed');
                              const blob = await res.blob();
                              setAiAudioUrl(URL.createObjectURL(blob));
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Unable to play audio');
                            } finally {
                              setAiAudioLoading(false);
                            }
                          }}
                        >
                          {aiAudioLoading ? 'Preparing Voice...' : '▶ Start Voice'}
                        </button>
                        {aiAudioUrl && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                              URL.revokeObjectURL(aiAudioUrl);
                              setAiAudioUrl(null);
                            }}
                          >
                            ⏹ Stop Voice
                          </button>
                        )}
                      </div>
                      {aiAudioUrl && (
                        <audio controls autoPlay src={aiAudioUrl} style={{ width: '100%', marginTop: 8 }} />
                      )}
                    </div>
                  )}
                </div>

                <div className="card">
                  <h4 style={{ marginTop: 0 }}>
                    {t.bookmarksHeading} ({bookmarks.length})
                  </h4>
                  {bookmarks.map((b) => (
                    <div key={b.id} style={{ fontSize: 13, marginBottom: 4 }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '4px 8px', fontSize: 12 }}
                        onClick={() => setCurrentPage(b.pageNumber)}
                      >
                        {t.pageLabel} {b.pageNumber}
                      </button>
                    </div>
                  ))}

                  <h4 style={{ marginTop: 16 }}>
                    Highlights ({highlights.length})
                  </h4>
                  {highlights.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        fontSize: 12,
                        padding: '6px 8px',
                        borderLeft: '3px solid var(--saffron)',
                        background: 'rgba(229, 138, 36, 0.08)',
                        marginBottom: 6,
                      }}
                    >
                      <strong>P.{h.pageNumber}:</strong> {h.selectedText.slice(0, 110)}
                      {h.selectedText.length > 110 ? '...' : ''}
                    </div>
                  ))}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, gap: 6, flexWrap: 'wrap' }}>
                    <h4 style={{ margin: 0 }}>
                      {t.notesHeading} ({notes.length})
                    </h4>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {notes.length > 0 && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '3px 8px', fontSize: 11 }}
                          onClick={() =>
                            downloadNotesAsFile(
                              notes.map((n) => ({ ...n, bookTitle: activeBook.title })),
                              `${activeBook.title}-notes`,
                            )
                          }
                          title="Download notes for this book"
                        >
                          ⬇ Download
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '3px 8px', fontSize: 11 }}
                        onClick={() => {
                          setPage('notes');
                          void loadAllNotes();
                        }}
                      >
                        All Notes →
                      </button>
                    </div>
                  </div>
                  <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8, marginBottom: 10 }}>
                    <textarea
                      rows={2}
                      placeholder={`${t.notesHeading} (${t.pageLabel} ${currentPage})...`}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      style={{ resize: 'vertical' }}
                    />
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        value={voiceNoteLang}
                        onChange={(e) => setVoiceNoteLang(e.target.value as typeof voiceNoteLang)}
                        disabled={isRecordingNote}
                        style={{ width: 'auto', fontSize: 12, padding: '6px 8px' }}
                        title="Voice note language"
                      >
                        <option value="hi-IN">हिन्दी (Voice)</option>
                        <option value="en-IN">English (Voice)</option>
                        <option value="mr-IN">मराठी (Voice)</option>
                        <option value="gu-IN">ગુજરાતી (Voice)</option>
                        <option value="ta-IN">தமிழ் (Voice)</option>
                        <option value="te-IN">తెలుగు (Voice)</option>
                        <option value="bn-IN">বাংলা (Voice)</option>
                      </select>
                      <button
                        type="button"
                        className={`btn ${isRecordingNote ? '' : 'btn-secondary'}`}
                        onClick={toggleVoiceNote}
                        style={isRecordingNote ? { background: '#c62828', color: '#fff' } : undefined}
                        title="Dictate voice note into text"
                      >
                        {isRecordingNote ? '⏹ Stop Voice' : '🎙 Voice Note'}
                      </button>
                      <button className="btn" type="submit" disabled={!noteInput.trim()} style={{ marginLeft: 'auto' }}>
                        {t.saveBtn}
                      </button>
                    </div>
                    {isRecordingNote && (
                      <div style={{ fontSize: 12, color: '#c62828', fontWeight: 600 }}>
                        ● Listening... speak your note, it will appear as text above.
                      </div>
                    )}
                  </form>
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        fontSize: 13,
                        padding: '6px 0',
                        borderBottom: '1px solid var(--border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div>
                        <strong>P.{n.pageNumber}:</strong> {n.content}
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '2px 6px', fontSize: 11, color: '#b71c1c', flexShrink: 0 }}
                        onClick={() => void handleDeleteNote(n.id)}
                        title="Delete note"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {page === 'profile' && (
          <div className="card" style={{ maxWidth: 680 }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                {t.preferredLangLabel}
              </label>
              <select
                value={appLang}
                onChange={(e) => changeAppLanguage(e.target.value as AppLanguage)}
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel} ({opt.label})
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0 }}>{user.fullName}</h2>
                  <span className="badge">
                    {user.roles?.some((r) => r !== 'USER') ? '🛡️ Admin' : '🙏 Normal User'}
                  </span>
                </div>
                <p style={{ marginTop: 6 }}>{user.email}</p>
                {user.credits && (
                  <p>
                    AI Credits: <strong>{user.credits.explanationCredits}</strong> credits •{' '}
                    <strong>{user.credits.imageCredits}</strong> bonus quote images
                  </p>
                )}

                {creditTracker && (
                  <div
                    style={{
                      marginTop: 12,
                      marginBottom: 14,
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid var(--border)',
                      background: 'rgba(255, 249, 239, 0.8)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      <strong style={{ color: 'var(--maroon)' }}>📊 Credit Tracker &amp; Rate Card</strong>
                      <span className="badge">
                        Daily AI Usage: {creditTracker.dailyUsed} / {creditTracker.dailyLimit} today
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink)', lineHeight: 1.7, marginBottom: 10 }}>
                      • Explain / Translate / Jyotish Chat: <strong>{creditTracker.rateCard.EXPLAIN ?? 1} Credit</strong><br />
                      • AI Palm Reading (Hast Rekha): <strong>{creditTracker.rateCard.PALM_READING ?? 3} Credits</strong><br />
                      • AI Quote Image: <strong>{creditTracker.rateCard.GENERATE_BACKGROUND ?? 5} Credits</strong><br />
                      • Combined DOB + Palm 5-Year Report: <strong>{creditTracker.rateCard.COMBINED_REPORT ?? 5} Credits</strong><br />
                      • Free Granths, DOB Kundli, 3D Navagraha &amp; Rashifal: <strong>Free (0 Credits)</strong>
                    </div>
                    {creditTracker.recentTransactions.length > 0 && (
                      <>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', marginBottom: 4 }}>
                          Recent Credit Activity
                        </div>
                        <div style={{ maxHeight: 150, overflowY: 'auto', fontSize: 12 }}>
                          {creditTracker.recentTransactions.map((tx) => (
                            <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                              <span>{tx.reason}</span>
                              <strong style={{ color: tx.delta >= 0 ? '#166534' : '#b91c1c' }}>
                                {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                              </strong>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {referralSummary && (
                  <div
                    style={{
                      marginTop: 14,
                      marginBottom: 16,
                      padding: 14,
                      borderRadius: 12,
                      border: '1px solid var(--gold)',
                      background: 'rgba(229, 138, 36, 0.08)',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: 'var(--maroon)', marginBottom: 4 }}>
                      Refer & Earn AI Credits (10 + 25)
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
                      Friend gets <strong>+{referralSummary.rewards.refereeBonusCredits}</strong> AI credits on sign-up, and you earn{' '}
                      <strong>+{referralSummary.rewards.referrerBonusCredits}</strong> AI credits!
                    </div>
                    <div style={{ fontSize: 13, marginBottom: 8 }}>
                      Your Code: <strong>{referralSummary.referralCode}</strong> • Invited:{' '}
                      <strong>{referralSummary.totalReferrals}</strong> • Earned:{' '}
                      <strong>+{referralSummary.totalCreditsEarned}</strong> credits
                    </div>
                    <button
                      type="button"
                      className="btn"
                      onClick={async () => {
                        const shareUrl = `${window.location.origin}${referralSummary.sharePath}`;
                        await navigator.clipboard?.writeText(shareUrl);
                        showToast('Referral link copied!');
                      }}
                    >
                      Copy Referral Link
                    </button>
                  </div>
                )}

                <div
                  style={{
                    marginTop: 14,
                    marginBottom: 16,
                    padding: 14,
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'rgba(255, 249, 239, 0.7)',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--maroon)', marginBottom: 8 }}>
                    🔐 Change / Update Password
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setError(null);
                      if (newPwd.length < 8) {
                        setError('New password must be at least 8 characters');
                        return;
                      }
                      if (newPwd !== confirmPwd) {
                        setError('New password and Confirm password do not match');
                        return;
                      }
                      setPwdSaving(true);
                      try {
                        const res = await webApi.changePassword(curPwd, newPwd);
                        setCurPwd('');
                        setNewPwd('');
                        setConfirmPwd('');
                        showToast(res.message || 'Password updated successfully!');
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Failed to update password');
                      } finally {
                        setPwdSaving(false);
                      }
                    }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                  >
                    <input
                      type={showChangePwd ? 'text' : 'password'}
                      placeholder="Current Password (leave blank if Google login)"
                      value={curPwd}
                      onChange={(e) => setCurPwd(e.target.value)}
                    />
                    <input
                      type={showChangePwd ? 'text' : 'password'}
                      placeholder="New Password (min 8 chars)"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      required
                      minLength={8}
                    />
                    <input
                      type={showChangePwd ? 'text' : 'password'}
                      placeholder="Confirm New Password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      required
                      minLength={8}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={showChangePwd}
                          onChange={(e) => setShowChangePwd(e.target.checked)}
                          style={{ width: 'auto' }}
                        />
                        Show Passwords
                      </label>
                      <button type="submit" className="btn" disabled={pwdSaving}>
                        {pwdSaving ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>
                </div>

                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setWebToken(null);
                    setUser(null);
                    setReferralSummary(null);
                  }}
                >
                  {t.signOutBtn}
                </button>

                <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                    Privacy: Only selected text is sent to AI when requested. You can permanently delete your account and reading data anytime.
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ borderColor: '#b91c1c', color: '#b91c1c' }}
                    onClick={async () => {
                      if (!window.confirm('Permanently delete your account and all personal reading data?')) return;
                      try {
                        await webApi.deleteAccount();
                        setWebToken(null);
                        setUser(null);
                        setReferralSummary(null);
                        showToast('Account deleted permanently.');
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Failed to delete account');
                      }
                    }}
                  >
                    Delete My Account
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h2 style={{ marginTop: 0 }}>{isRegister ? t.registerTitle : t.signInTitle}</h2>
                {isRegister && (
                  <>
                    <input
                      placeholder={t.fullNamePlaceholder}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                    <input
                      placeholder="Referral Code (Optional - get +10 AI credits)"
                      value={referralCodeInput}
                      onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                    />
                  </>
                )}
                <input
                  type="email"
                  placeholder={t.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t.passwordPlaceholder}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingRight: 64 }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    style={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--maroon)',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <button className="btn" type="submit">
                  {isRegister ? t.registerBtn : t.signInBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsRegister((r) => !r)}
                >
                  {isRegister ? t.switchToLogin : t.switchToRegister}
                </button>
                <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)' }}>or</div>
                <GoogleSignInButton
                  onCredential={handleGoogleCredential}
                  onError={(msg) => setError(msg)}
                />
              </form>
            )}
          </div>
        )}
        </Suspense>
      </main>

      {welcomeOfferOpen && (
        <div
          className="modal-backdrop"
          onClick={() => {
            localStorage.setItem('bhakti_welcome_seen', '1');
            setWelcomeOfferOpen(false);
          }}
        >
          <div
            className="modal-card"
            style={{ borderColor: 'var(--saffron)', borderWidth: 2, textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 28, color: 'var(--saffron)' }}>ॐ</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--saffron)', marginTop: 4 }}>
              FIRST-TIME DEVOTEE WELCOME OFFER
            </div>
            <h2 style={{ margin: '8px 0', color: 'var(--maroon)' }}>
              Welcome to DivyaGranth!
            </h2>
            <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>
              Start your daily spiritual reading with <strong>5 Free AI Shloka Explanations</strong>,{' '}
              <strong>2 Free Quote Studio Images</strong>, and up to <strong>38% OFF</strong> on Premium Plans (starting at ₹99)!
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
              <button
                className="btn"
                onClick={() => {
                  localStorage.setItem('bhakti_welcome_seen', '1');
                  setWelcomeOfferOpen(false);
                  setPage('premium');
                }}
              >
                View Welcome Offers
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  localStorage.setItem('bhakti_welcome_seen', '1');
                  setWelcomeOfferOpen(false);
                  setIsRegister(true);
                  setAuthModalOpen(true);
                }}
              >
                Claim 5 Free AI Credits
              </button>
            </div>
          </div>
        </div>
      )}

      {authModalOpen && (
        <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, color: 'var(--maroon)' }}>
                {authMode === 'forgot'
                  ? 'Forgot Password'
                  : authMode === 'reset'
                    ? 'Reset Password'
                    : isRegister
                      ? t.registerTitle
                      : t.signInTitle}
              </h2>
              <button className="btn btn-secondary" onClick={() => setAuthModalOpen(false)}>
                ✕
              </button>
            </div>
            {error && <div className="error">{error}</div>}
            {authInfoMsg && (
              <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 12px', borderRadius: 8, marginBottom: 10, fontSize: 13 }}>
                {authInfoMsg}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18, alignItems: 'start' }}>
              {authMode === 'forgot' ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setError(null);
                    setAuthInfoMsg(null);
                    try {
                      const res = await webApi.forgotPassword(email);
                      setAuthInfoMsg(res.message);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Failed to send reset email');
                    }
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
                    Enter your registered email and we will send a password reset link via Resend.
                  </p>
                  <input
                    type="email"
                    placeholder={t.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <button className="btn" type="submit">
                    Send Reset Link
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setError(null);
                      setAuthInfoMsg(null);
                      setAuthMode('reset');
                    }}
                  >
                    Have a reset token? Enter it
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setError(null);
                      setAuthInfoMsg(null);
                      setAuthMode('login');
                    }}
                  >
                    Back to Sign In
                  </button>
                </form>
              ) : authMode === 'reset' ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setError(null);
                    setAuthInfoMsg(null);
                    try {
                      const res = await webApi.resetPassword({
                        token: resetTokenInput.trim(),
                        newPassword: newPasswordInput,
                      });
                      setAuthInfoMsg(res.message);
                      setResetTokenInput('');
                      setNewPasswordInput('');
                      setAuthMode('login');
                      setIsRegister(false);
                      window.history.replaceState({}, '', '/');
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Failed to reset password');
                    }
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <input
                    placeholder="Paste Reset Token from email"
                    value={resetTokenInput}
                    onChange={(e) => setResetTokenInput(e.target.value)}
                    required
                  />
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="New Password (min 8 chars)"
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      minLength={8}
                      style={{ paddingRight: 64 }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--maroon)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <button className="btn" type="submit">
                    Update Password
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setError(null);
                      setAuthInfoMsg(null);
                      setAuthMode('login');
                    }}
                  >
                    Back to Sign In
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {isRegister && (
                    <>
                      <input
                        placeholder={t.fullNamePlaceholder}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                      <input
                        placeholder="Referral Code (Optional - get +10 AI credits)"
                        value={referralCodeInput}
                        onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                      />
                    </>
                  )}
                  <input
                    type="email"
                    placeholder={t.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t.passwordPlaceholder}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingRight: 64 }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--maroon)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {!isRegister && (
                    <div style={{ textAlign: 'right', marginTop: -6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setAuthInfoMsg(null);
                          setAuthMode('forgot');
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--maroon)',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                          textDecoration: 'underline',
                        }}
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                  <button className="btn" type="submit">
                    {isRegister ? t.registerBtn : t.signInBtn}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setIsRegister((r) => !r);
                      setAuthMode((m) => (m === 'register' ? 'login' : 'register'));
                    }}
                  >
                    {isRegister ? t.switchToLogin : t.switchToRegister}
                  </button>
                  <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)' }}>or</div>
                  <GoogleSignInButton
                    onCredential={handleGoogleCredential}
                    onError={(msg) => setError(msg)}
                  />
                </form>
              )}

              {!user && (
                <div style={{ padding: 14, borderRadius: 12, border: '1px solid var(--border)', background: 'rgba(255, 249, 239, 0.85)' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--maroon)', marginBottom: 6 }}>
                    ✨ Try Free Demo User (10 Minutes)
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 0, lineHeight: 1.5 }}>
                    Explore Free Granths, Pooja Vidhis, DOB Kundli, 3D Navagraha &amp; Notes without registering. Session auto-expires in 10 minutes.
                  </p>
                  <div style={{ fontSize: 12, padding: 10, borderRadius: 8, background: '#fff', border: '1px solid var(--border)' }}>
                    <div><strong>Email:</strong> <code>demo@bhaktiapp.local</code></div>
                    <div><strong>Password:</strong> <code>Demo@123456</code></div>
                    <button
                      type="button"
                      className="btn"
                      style={{ marginTop: 8, padding: '6px 12px', fontSize: 12, width: '100%' }}
                      onClick={() => {
                        setAuthMode('login');
                        setIsRegister(false);
                        setEmail('demo@bhaktiapp.local');
                        setPassword('Demo@123456');
                      }}
                    >
                      Fill Demo User (10-Min Free Access)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {shareDraft && (() => {
        const shareUrl = buildShareUrl(shareDraft);
        const shareMessage = `“${shareDraft.quote.trim()}”\n— ${shareDraft.source}\n\nRead on DivyaGranth:\n${shareUrl}`;
        return (
          <div className="modal-backdrop" onClick={() => setShareDraft(null)}>
            <div className="card modal-card" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ margin: 0, color: 'var(--maroon)' }}>🔗 Share Quote & Link</h2>
                <button className="btn btn-secondary" onClick={() => setShareDraft(null)}>✕</button>
              </div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Quote / Line (you can trim or edit before sharing)
              </label>
              <textarea
                rows={4}
                value={shareDraft.quote}
                onChange={(e) => setShareDraft({ ...shareDraft, quote: e.target.value, dirty: true })}
                style={{ marginBottom: 10 }}
              />
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Source
              </label>
              <input
                value={shareDraft.source}
                onChange={(e) => setShareDraft({ ...shareDraft, source: e.target.value, dirty: true })}
                style={{ marginBottom: 10 }}
              />
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Short Share Link
              </label>
              <div style={{ display: 'flex', gap: 6, marginBottom: 14, alignItems: 'center' }}>
                <input
                  readOnly
                  value={shareDraft.shortLoading ? 'Generating short link...' : shareUrl}
                  style={{ fontSize: 13, fontWeight: 600, color: 'var(--maroon)' }}
                />
                {shareDraft.dirty && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={shareDraft.shortLoading || !shareDraft.quote.trim()}
                    onClick={() => void generateShortLink(shareDraft)}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    🔄 Update Link
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={async () => {
                    if (navigator.share) {
                      try {
                        await navigator.share({
                          title: `DivyaGranth — ${shareDraft.source}`,
                          text: `“${shareDraft.quote.trim()}” — ${shareDraft.source}`,
                          url: shareUrl,
                        });
                        return;
                      } catch {
                        // fallback to clipboard
                      }
                    }
                    await navigator.clipboard?.writeText(shareMessage);
                    showToast('Quote + Link copied!');
                  }}
                >
                  📤 Share Now
                </button>
                <a
                  className="btn btn-secondary"
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  💬 WhatsApp
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(shareMessage);
                    showToast('Quote + Link copied!');
                  }}
                >
                  📋 Copy Quote + Link
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(shareUrl);
                    showToast('Link copied!');
                  }}
                >
                  🔗 Copy Link
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedText(shareDraft.quote);
                    setShareDraft(null);
                    setPage('create');
                  }}
                >
                  🎨 Create Quote Image
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {sharedLandingQuote && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setSharedLandingQuote(null);
            window.history.replaceState({}, '', '/');
          }}
        >
          <div className="card modal-card" style={{ maxWidth: 520, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 28, color: 'var(--saffron)', marginBottom: 6 }}>ॐ</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase' }}>
              Shared Sacred Quote
            </div>
            <p
              style={{
                fontSize: 18,
                lineHeight: 1.75,
                color: 'var(--maroon)',
                fontWeight: 600,
                whiteSpace: 'pre-wrap',
                margin: '14px 0',
              }}
            >
              “{sharedLandingQuote.quote}”
            </p>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
              — {sharedLandingQuote.source}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {sharedLandingQuote.docId && (
                <button
                  type="button"
                  className="btn"
                  onClick={async () => {
                    try {
                      const { viewUrl } = await webApi.getViewUrl(sharedLandingQuote.docId!);
                      setActiveBook({
                        id: sharedLandingQuote.docId!,
                        title: sharedLandingQuote.source,
                        bookType: 'admin',
                        pdfUrl: viewUrl,
                      });
                      setCurrentPage(sharedLandingQuote.page || 1);
                      setSharedLandingQuote(null);
                      window.history.replaceState({}, '', '/');
                      setPage('reader');
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Sign in or upgrade to read this Granth');
                    }
                  }}
                >
                  📖 Read in Granth (Page {sharedLandingQuote.page || 1})
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedText(sharedLandingQuote.quote);
                  setSharedLandingQuote(null);
                  window.history.replaceState({}, '', '/');
                  setPage('create');
                }}
              >
                🎨 Create Quote Image
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const copy = sharedLandingQuote;
                  setSharedLandingQuote(null);
                  window.history.replaceState({}, '', '/');
                  openShareQuote(copy.quote, copy.source, copy.docId, copy.page);
                }}
              >
                🔗 Share
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSharedLandingQuote(null);
                  window.history.replaceState({}, '', '/');
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <footer
        style={{
          marginTop: 28,
          padding: '14px 16px 76px',
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
          fontSize: 12.5,
          color: 'var(--muted)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <span>{t.brand} • Sanatan Digital Granth &amp; Vedic Jyotish</span>
        <a href="/sitemap.html" style={{ color: 'var(--maroon)', fontWeight: 600, textDecoration: 'none' }}>
          🗺️ Sitemap
        </a>
        {pageStats && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '4px 12px',
              borderRadius: 999,
              background: 'rgba(114, 44, 50, 0.08)',
              border: '1px solid var(--border)',
              color: 'var(--maroon)',
              fontWeight: 600,
            }}
          >
            <span>👁️ Total Views: {pageStats.totalViews.toLocaleString()}</span>
            <span>•</span>
            <span>📅 Today: {pageStats.todayViews.toLocaleString()}</span>
            <span>•</span>
            <span>🟢 Live: {pageStats.liveUsers}</span>
          </span>
        )}
      </footer>

      <FloatingAstroChat
        onRequireAuth={() => setAuthModalOpen(true)}
        onOpenJyotish={() => { setPage('jyotish'); pushLocalizedPath('/jyotish'); }}
        askLabel={t.askAiJyotishBtn}
        closeLabel={t.closeJyotishBtn}
        onCreditsUpdated={async () => {
          try {
            const [refreshed, tracker] = await Promise.all([webApi.getProfile(), webApi.getAiCredits()]);
            setUser(refreshed);
            setCreditTracker(tracker);
          } catch {
            // ignore
          }
        }}
      />
    </div>
  );
}
