const API_BASE = '/api/v1';

export function getWebToken(): string | null {
  return localStorage.getItem('bhakti_web_token');
}

export function setWebToken(token: string | null) {
  if (token) localStorage.setItem('bhakti_web_token', token);
  else localStorage.removeItem('bhakti_web_token');
}

async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getWebToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    },
  });
  const rawText = await res.text();
  let json: { success?: boolean; data?: T; error?: { message?: string } } | null = null;
  try {
    json = rawText ? (JSON.parse(rawText) as { success?: boolean; data?: T; error?: { message?: string } }) : null;
  } catch {
    throw new Error(`Server returned unexpected response (HTTP ${res.status}). Please ensure API is updated.`);
  }
  if (!res.ok || !json?.success) {
    throw new Error(json?.error?.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  description?: string | null;
  language: string;
  accessType: 'FREE' | 'PREMIUM';
  isFeatured: boolean;
  viewCount: number;
  category: { id: string; name: string; slug: string };
}

export interface Bookmark {
  id: string;
  pageNumber: number;
  label?: string | null;
}

export interface ReadingNote {
  id: string;
  bookType?: 'admin' | 'personal';
  bookId?: string;
  bookTitle?: string;
  pageNumber: number;
  content: string;
  createdAt?: string;
}

export interface HighlightItem {
  id: string;
  pageNumber: number;
  selectedText: string;
  color: string;
}

export interface ReferralSummary {
  referralCode: string;
  sharePath: string;
  rewards: {
    refereeBonusCredits: number;
    referrerBonusCredits: number;
  };
  totalReferrals: number;
  totalCreditsEarned: number;
  recentReferrals: Array<{
    id: string;
    name: string;
    creditsEarned: number;
    createdAt: string;
  }>;
}

export interface HomeDailyContent {
  dailyShloka: {
    sanskritText: string;
    meaningEn: string;
    meaningHi: string;
    source?: string | null;
  } | null;
  dailyThought: { title: string; body: string } | null;
  festivals: Array<{ id: string; name: string; description?: string | null; festivalDate: string; poojaVidhi?: string | null }>;
  recentBooks: Array<{ id: string; title: string; language: string; accessType: string; category: { name: string } }>;
  popularAudio: Array<{ id: string; title: string; artist?: string | null; category: string; durationSec: number }>;
}

export interface TrackerSummary {
  today: { readingMinutes: number; listeningMinutes: number; targetMinutes: number; achievedMinutes: number };
  streak: { currentStreak: number; longestStreak: number; lastActiveAt: string | null };
  weekly: Array<{ date: string; readingMinutes: number; listeningMinutes: number; pagesRead: number }>;
  monthly: { readingMinutes: number; listeningMinutes: number; pagesRead: number; sessionsCount: number };
}

export interface AudioTrack {
  id: string;
  title: string;
  artist?: string | null;
  category: string;
  language: string;
  durationSec: number;
  isPremium: boolean;
}

export type PlanCode =
  | 'TRIAL_7D'
  | 'STARTER_30D'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'YEARLY'
  | 'UNLIMITED_MONTHLY';

export interface SubscriptionPlanItem {
  id: string;
  code: PlanCode;
  name: string;
  priceInr: number;
  durationDays: number;
  explanationAllowance: number;
  imageAllowance: number;
  dailyAiLimit?: number;
  maxPremiumPdfs?: number;
  isAdFree?: boolean;
  gstPercent?: number;
  gstAmountInr?: number;
  totalAmountInr?: number;
}

export interface SubscriptionStatusInfo {
  isPremium: boolean;
  isAdFree?: boolean;
  maxPremiumPdfs?: number;
  subscription: {
    id: string;
    planCode: string;
    planName: string;
    provider: string;
    status: string;
    currentPeriodEnd: string | null;
  } | null;
}

export interface CreditTrackerInfo {
  explanationCredits: number;
  imageCredits: number;
  dailyUsed: number;
  dailyLimit: number;
  rateCard: Record<string, number>;
  recentTransactions: Array<{
    id: string;
    delta: number;
    creditKind: string;
    reason: string;
    createdAt: string;
  }>;
}

export const webApi = {
  register: (payload: { email: string; password: string; fullName: string; referralCode?: string }) =>
    req<{ user: { id: string; email: string; fullName: string }; accessToken: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    req<{ user: { id: string; email: string; fullName: string }; accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getOAuthConfig: () =>
    req<{ googleClientId: string | null; googleAndroidClientId: string | null }>('/auth/oauth-config'),

  googleLogin: (payload: { idToken: string; referralCode?: string }) =>
    req<{ user: { id: string; email: string; fullName: string }; accessToken: string }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () =>
    req<{
      id: string;
      email: string;
      fullName: string;
      roles?: string[];
      referralCode?: string | null;
      credits: { explanationCredits: number; imageCredits: number } | null;
    }>('/auth/profile'),

  getReferrals: () => req<ReferralSummary>('/auth/referrals'),

  getCategories: () => req<Category[]>('/library/categories'),

  getDocuments: (params?: { categoryId?: string; language?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.categoryId) qs.set('categoryId', params.categoryId);
    if (params?.language) qs.set('language', params.language);
    if (params?.q) qs.set('q', params.q);
    const query = qs.toString();
    return req<{ items: DocumentItem[] }>(`/library/documents${query ? `?${query}` : ''}`);
  },

  getViewUrl: (id: string) =>
    req<{ viewUrl: string; expiresInSeconds: number }>(`/library/documents/${id}/view-url`),

  getBookmarks: (bookId: string) => req<Bookmark[]>(`/reading/bookmarks?bookId=${bookId}`),

  addBookmark: (payload: { bookType: 'admin' | 'personal'; bookId: string; pageNumber: number; label?: string }) =>
    req<Bookmark>('/reading/bookmarks', { method: 'POST', body: JSON.stringify(payload) }),

  getNotes: (bookId: string) => req<ReadingNote[]>(`/reading/notes?bookId=${bookId}`),

  getAllNotes: () => req<ReadingNote[]>('/reading/notes'),

  addNote: (payload: { bookType: 'admin' | 'personal'; bookId: string; pageNumber: number; content: string }) =>
    req<ReadingNote>('/reading/notes', { method: 'POST', body: JSON.stringify(payload) }),

  deleteNote: (id: string) => req<void>(`/reading/notes/${id}`, { method: 'DELETE' }),

  getHighlights: (bookId: string) => req<HighlightItem[]>(`/reading/highlights?bookId=${bookId}`),

  addHighlight: (payload: {
    bookType: 'admin' | 'personal';
    bookId: string;
    pageNumber: number;
    selectedText: string;
  }) => req<HighlightItem>('/reading/highlights', { method: 'POST', body: JSON.stringify(payload) }),

  explainText: (payload: { text: string; language: 'hi' | 'en' | 'hinglish'; contextTitle?: string }) =>
    req<{ originalText: string; output: string; modelId: string }>('/ai/explain', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  translateText: (payload: { text: string; targetLanguage: 'hi' | 'en' | 'hinglish' }) =>
    req<{ originalText: string; output: string; modelId: string }>('/ai/translate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateBackground: (payload: { theme: string; aspectRatio: '1:1' | '9:16' | '16:9' }) =>
    req<{ requestId: string; imageUrl: string; aspectRatio: '1:1' | '9:16' | '16:9' }>(
      '/ai/generate-background',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),

  getHomeContent: () => req<HomeDailyContent>('/content/home'),

  getTrackerSummary: () => req<TrackerSummary>('/tracker/summary'),

  updateDailyGoal: (targetMinutes: number) =>
    req('/tracker/goal', { method: 'PATCH', body: JSON.stringify({ targetMinutes }) }),

  recordReadingSession: (payload: {
    bookType: 'admin' | 'personal';
    bookId: string;
    durationSeconds: number;
    pagesRead: number;
    startedAt: string;
    endedAt: string;
  }) => req('/reading/sessions', { method: 'POST', body: JSON.stringify(payload) }),

  recordListeningSession: (payload: {
    bhajanId: string;
    durationSeconds: number;
    startedAt: string;
    endedAt: string;
  }) => req('/tracker/listening', { method: 'POST', body: JSON.stringify(payload) }),

  getAudioTracks: (params?: { category?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.q) qs.set('q', params.q);
    const q = qs.toString();
    return req<AudioTrack[]>(`/audio/bhajans${q ? `?${q}` : ''}`);
  },

  getAudioStreamUrl: (id: string) =>
    req<{ streamUrl: string; expiresInSeconds: number }>(`/audio/tracks/${id}/stream-url`),

  getFavorites: () => req<AudioTrack[]>('/audio/favorites'),

  toggleFavorite: (bhajanId: string) =>
    req<{ favorited: boolean }>(`/audio/favorites/${bhajanId}`, { method: 'POST' }),

  getPlans: () => req<SubscriptionPlanItem[]>('/subscriptions/plans'),

  getSubscriptionStatus: () => req<SubscriptionStatusInfo>('/subscriptions/status'),

  getAiCredits: () => req<CreditTrackerInfo>('/ai/credits'),

  createPaymentOrder: (planCode: PlanCode) =>
    req<{
      providerOrderId: string;
      amountInr: number;
      currency: string;
      keyId: string;
      plan: { code: string; name: string };
    }>('/payments/create-order', { method: 'POST', body: JSON.stringify({ planCode }) }),

  verifyRazorpayPayment: (payload: {
    planCode: PlanCode;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => req('/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),

  cancelSubscription: () => req('/payments/cancel', { method: 'POST' }),

  deleteAccount: () => req('/auth/account', { method: 'DELETE' }),

  forgotPassword: (email: string) =>
    req<{ sent: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: { token: string; newPassword: string }) =>
    req<{ reset: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    req<{ updated: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  createSharedQuote: (payload: {
    quote: string;
    source: string;
    docId?: string;
    pageNumber?: number;
  }) =>
    req<{
      code: string;
      quote: string;
      source: string;
      docId?: string | null;
      pageNumber?: number | null;
    }>('/quotes/share', { method: 'POST', body: JSON.stringify(payload) }),

  getSharedQuote: (code: string) =>
    req<{
      code: string;
      quote: string;
      source: string;
      docId?: string | null;
      pageNumber?: number | null;
    }>(`/quotes/${encodeURIComponent(code)}`),

  getDailyRashifal: () =>
    req<{
      date: string;
      items: Array<{
        slug?: string;
        rashiEn: string;
        rashiHi: string;
        lord: string;
        guidanceHi: string;
        guidanceEn: string;
        luckyColor: string;
        luckyNumber: number;
      }>;
    }>('/astrology/rashifal'),

  getDetailedRashifal: (sign: string, lang: 'hi' | 'en' | 'hinglish' = 'hi') =>
    req<{
      slug: string;
      rashiEn: string;
      rashiHi: string;
      lord: string;
      date: string;
      language: 'hi' | 'en' | 'hinglish';
      today: {
        overview: string;
        careerFinance: string;
        loveFamily: string;
        healthEnergy: string;
        luckyColor: string;
        luckyNumber: number;
        remedyMantra: string;
      };
      weekly: {
        summary: string;
        bestDays: string;
        cautionDays: string;
        days: Array<{ day: string; focus: string; guidance: string }>;
      };
      source: 'ai' | 'deterministic';
    }>(`/astrology/rashifal/${encodeURIComponent(sign)}?lang=${lang}`),

  getBirthChart: (payload: {
    name: string;
    dob: string;
    tob?: string;
    timeUnknown?: boolean;
    place?: string;
  }) =>
    req<{
      name: string;
      dob: string;
      tob: string;
      place: string;
      ayanamsa: number;
      rashi: { en: string; hi: string; lord: string; degree: number };
      sunSign: { en: string; hi: string; lord: string; degree: number };
      lagna: { available: boolean; note: string; rashiEn: string; rashiHi: string; degree: number };
      nakshatra: string;
      pada: number;
      currentMahadasha: string;
      doshas?: {
        mangalDosha: boolean;
        sadeSatiActive: boolean;
        recommendedRemedies: string[];
      };
      planets: Array<{ planet: string; longitude: number; rashiEn: string; rashiHi: string; degree: number }>;
    }>('/astrology/birth-chart', { method: 'POST', body: JSON.stringify(payload) }),

  analyzePalm: (payload: { imageDataUrl: string; hand: 'left' | 'right'; language: 'hi' | 'en' | 'hinglish' }) =>
    req<{
      valid: boolean;
      message?: string;
      lines?: { life_line?: string; heart_line?: string; head_line?: string; fate_line?: string };
      reading?: { personality?: string; career_wealth?: string; love_marriage?: string; health_energy?: string };
      strengths?: string[];
      guidance?: string;
    }>('/astrology/palm-reading', { method: 'POST', body: JSON.stringify(payload) }),

  askAstrologer: (payload: {
    question: string;
    language: 'hi' | 'en' | 'hinglish';
    chartSummary: string;
    palmSummary?: string;
  }) =>
    req<{ answer: string; remainingCredits: number }>('/astrology/ask', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateCombinedAstroReport: (payload: {
    language: 'hi' | 'en' | 'hinglish';
    chartSummary: string;
    palmSummary?: string;
  }) =>
    req<{ report: string; remainingCredits: number }>('/astrology/combined-report', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  recordPageView: (visitorId: string, path: string) =>
    req<{ totalViews: number; todayViews: number; liveUsers: number }>('/content/page-view', {
      method: 'POST',
      body: JSON.stringify({ visitorId, path }),
    }),
};
