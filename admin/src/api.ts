const API_BASE = '/api/v1';

export function getToken(): string | null {
  return localStorage.getItem('bhakti_admin_token');
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem('bhakti_admin_token', token);
  } else {
    localStorage.removeItem('bhakti_admin_token');
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json?.error?.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface AdminDocument {
  id: string;
  title: string;
  description?: string | null;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  language: string;
  pdfKey: string;
  thumbnailKey?: string | null;
  fileSize: number;
  accessType: 'FREE' | 'PREMIUM';
  status: 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';
  isFeatured: boolean;
  displayOrder: number;
  viewCount: number;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalPublishedPdfs: number;
  totalViews: number;
  mostReadDocuments: Array<{
    id: string;
    title: string;
    viewCount: number;
    accessType: string;
    status: string;
  }>;
  aiUsage: { totalRequests: number };
  paymentSummary: { successfulTransactions: number; totalRevenueInr: number };
}

export interface SubscriptionPlan {
  id: string;
  code: 'TRIAL_7D' | 'STARTER_30D' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'UNLIMITED_MONTHLY';
  name: string;
  priceInr: number;
  durationDays: number;
}

export interface AdminUserItem {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
  activeSubscription: {
    id: string;
    planCode: string;
    planName: string;
    status: string;
    currentPeriodEnd: string | null;
  } | null;
  credits: {
    explanationCredits: number;
    imageCredits: number;
  } | null;
}

export const api = {
  login: (email: string, password: string) =>
    request<{
      user: { id: string; email: string; fullName: string; roles: string[] };
      accessToken: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  forgotPassword: (email: string) =>
    request<{ sent: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: { token: string; newPassword: string }) =>
    request<{ reset: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () =>
    request<{ id: string; email: string; fullName: string; roles: string[] }>('/auth/profile'),

  getDashboard: () => request<DashboardStats>('/admin/dashboard'),

  getCategories: () => request<Category[]>('/library/categories'),

  createCategory: (payload: { name: string; slug: string; description?: string; displayOrder: number }) =>
    request<Category>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDocuments: (params?: { status?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.q) qs.set('q', params.q);
    const query = qs.toString();
    return request<AdminDocument[]>(`/admin/documents${query ? `?${query}` : ''}`);
  },

  uploadFile: (file: File, purpose: 'pdf' | 'thumbnail') => {
    const form = new FormData();
    form.append('file', file);
    form.append('purpose', purpose);
    return request<{ storageKey: string; sizeBytes: number; mimeType: string }>('/admin/documents/upload', {
      method: 'POST',
      body: form,
    });
  },

  createDocument: (payload: {
    title: string;
    description?: string;
    categoryId: string;
    language: string;
    pdfKey: string;
    thumbnailKey?: string;
    fileSize: number;
    accessType: 'FREE' | 'PREMIUM';
    isFeatured: boolean;
    displayOrder: number;
  }) =>
    request<AdminDocument>('/admin/documents', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateDocument: (
    id: string,
    payload: Partial<{
      title: string;
      description: string;
      categoryId: string;
      language: string;
      pdfKey: string;
      thumbnailKey: string;
      fileSize: number;
      accessType: 'FREE' | 'PREMIUM';
      isFeatured: boolean;
    }>,
  ) =>
    request<AdminDocument>(`/admin/documents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  publishDocument: (id: string) =>
    request<AdminDocument>(`/admin/documents/${id}/publish`, { method: 'POST' }),

  unpublishDocument: (id: string) =>
    request<AdminDocument>(`/admin/documents/${id}/unpublish`, { method: 'POST' }),

  deleteDocument: (id: string) =>
    request<void>(`/admin/documents/${id}`, { method: 'DELETE' }),

  getPreviewUrl: (id: string) =>
    request<{ previewUrl: string; expiresInSeconds: number }>(`/admin/documents/${id}/preview-url`),

  getPlans: () => request<SubscriptionPlan[]>('/admin/plans'),

  getUsers: (q?: string) =>
    request<AdminUserItem[]>(`/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`),

  activateUserPlan: (userId: string, planCode: 'TRIAL_7D' | 'STARTER_30D' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'UNLIMITED_MONTHLY') =>
    request(`/admin/users/${userId}/subscription/activate`, {
      method: 'POST',
      body: JSON.stringify({ planCode }),
    }),

  deactivateUserPlan: (userId: string) =>
    request(`/admin/users/${userId}/subscription/deactivate`, {
      method: 'POST',
    }),

  upsertDailyShloka: (payload: {
    sanskritText: string;
    meaningEn: string;
    meaningHi: string;
    source?: string;
    displayDate: string;
  }) =>
    request('/admin/content/shloka', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createThought: (payload: { title: string; body: string; language: string }) =>
    request('/admin/content/thought', {
      method: 'POST',
      body: JSON.stringify({ ...payload, isPublished: true }),
    }),

  createFestival: (payload: {
    name: string;
    description?: string;
    festivalDate: string;
    poojaVidhi?: string;
  }) =>
    request('/admin/content/festival', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getFestivals: () =>
    request<
      Array<{
        id: string;
        name: string;
        description?: string | null;
        festivalDate: string;
        poojaVidhi?: string | null;
        isActive: boolean;
      }>
    >('/admin/content/festivals'),

  deleteFestival: (id: string) =>
    request<void>(`/admin/content/festival/${id}`, { method: 'DELETE' }),
};
