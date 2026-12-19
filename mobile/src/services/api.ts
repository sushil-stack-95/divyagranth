const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:4000/api/v1';

export interface LibraryCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  displayOrder: number;
}

export interface LibraryDocument {
  id: string;
  title: string;
  description?: string | null;
  language: string;
  thumbnailUrl?: string | null;
  fileSize: number;
  pageCount?: number | null;
  accessType: 'FREE' | 'PREMIUM';
  isFeatured: boolean;
  viewCount: number;
  category: { id: string; name: string; slug: string };
}

export interface MobileUserProfile {
  id: string;
  email: string;
  fullName: string;
  referralCode?: string | null;
  credits: { explanationCredits: number; imageCredits: number } | null;
}

export interface MobileReferralSummary {
  referralCode: string;
  sharePath: string;
  rewards: { refereeBonusCredits: number; referrerBonusCredits: number };
  totalReferrals: number;
  totalCreditsEarned: number;
}

async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    },
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json?.error?.message || `API error (${res.status})`);
  }
  return json.data as T;
}

export const mobileApi = {
  register: (payload: { email: string; password: string; fullName: string; referralCode?: string }) =>
    apiRequest<{ user: MobileUserProfile; accessToken: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ user: MobileUserProfile; accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  googleLogin: (payload: { idToken: string; referralCode?: string }) =>
    apiRequest<{ user: MobileUserProfile; accessToken: string }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: (token: string) => apiRequest<MobileUserProfile>('/auth/profile', {}, token),

  getReferrals: (token: string) => apiRequest<MobileReferralSummary>('/auth/referrals', {}, token),

  getCategories: () => apiRequest<LibraryCategory[]>('/library/categories'),

  getDocuments: (params?: { categoryId?: string; language?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.categoryId) qs.set('categoryId', params.categoryId);
    if (params?.language) qs.set('language', params.language);
    if (params?.q) qs.set('q', params.q);
    const query = qs.toString();
    return apiRequest<{ items: LibraryDocument[] }>(`/library/documents${query ? `?${query}` : ''}`);
  },

  getViewUrl: (id: string, token?: string | null) =>
    apiRequest<{ viewUrl: string; expiresInSeconds: number }>(`/library/documents/${id}/view-url`, {}, token),

  explainText: (
    payload: { text: string; language: 'hi' | 'en' | 'hinglish'; contextTitle?: string },
    token: string,
  ) =>
    apiRequest<{ originalText: string; output: string; modelId: string }>(
      '/ai/explain',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  generateBackground: (
    payload: { theme: string; aspectRatio: '1:1' | '9:16' | '16:9' },
    token: string,
  ) =>
    apiRequest<{ requestId: string; imageUrl: string; aspectRatio: '1:1' | '9:16' | '16:9' }>(
      '/ai/generate-background',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  getHomeContent: () =>
    apiRequest<{
      dailyShloka: { sanskritText: string; meaningEn: string; meaningHi: string; source?: string } | null;
      dailyThought: { title: string; body: string } | null;
      festivals: Array<{ id: string; name: string; description?: string; festivalDate: string }>;
    }>('/content/home'),

  getTrackerSummary: (token: string) =>
    apiRequest<{
      today: { readingMinutes: number; listeningMinutes: number; targetMinutes: number; achievedMinutes: number };
      streak: { currentStreak: number; longestStreak: number };
    }>('/tracker/summary', {}, token),

  getAudioTracks: (category?: string) =>
    apiRequest<
      Array<{ id: string; title: string; artist?: string; category: string; language: string; durationSec: number }>
    >(`/audio/bhajans${category ? `?category=${encodeURIComponent(category)}` : ''}`),

  getAudioStreamUrl: (id: string, token?: string | null) =>
    apiRequest<{ streamUrl: string }>(`/audio/tracks/${id}/stream-url`, {}, token),

  deleteAccount: (token: string) =>
    apiRequest<{ message?: string }>('/auth/account', { method: 'DELETE' }, token),
};
