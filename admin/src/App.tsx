import React, { useEffect, useState } from 'react';
import {
  AdminDocument,
  AdminUserItem,
  api,
  Category,
  DashboardStats,
  getToken,
  setToken,
  SubscriptionPlan,
} from './api';

type Tab = 'dashboard' | 'documents' | 'categories' | 'content' | 'users';

export function App() {
  const [user, setUser] = useState<{ email: string; fullName: string; roles: string[] } | null>(null);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [email, setEmail] = useState('admin@bhaktiapp.local');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [loginInfo, setLoginInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [documents, setDocuments] = useState<AdminDocument[]>([]);
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlanByUser, setSelectedPlanByUser] = useState<Record<string, 'TRIAL_7D' | 'STARTER_30D' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'UNLIMITED_MONTHLY'>>({});
  const [userSearch, setUserSearch] = useState('');

  // Daily content form
  const [shlokaText, setShlokaText] = useState('');
  const [shlokaHi, setShlokaHi] = useState('');
  const [shlokaEn, setShlokaEn] = useState('');
  const [shlokaSource, setShlokaSource] = useState('');
  const [thoughtTitle, setThoughtTitle] = useState('');
  const [thoughtBody, setThoughtBody] = useState('');
  const [festName, setFestName] = useState('');
  const [festDate, setFestDate] = useState('');
  const [festDesc, setFestDesc] = useState('');
  const [festVidhi, setFestVidhi] = useState('');
  const [festivals, setFestivals] = useState<
    Array<{
      id: string;
      name: string;
      description?: string | null;
      festivalDate: string;
      poojaVidhi?: string | null;
      isActive: boolean;
    }>
  >([]);
  const [contentMsg, setContentMsg] = useState<string | null>(null);

  // New document form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [language, setLanguage] = useState('Hindi');
  const [accessType, setAccessType] = useState<'FREE' | 'PREMIUM'>('FREE');
  const [isFeatured, setIsFeatured] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);

  // New category form
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');

  // Edit / Replace PDF modal state
  const [editingDoc, setEditingDoc] = useState<AdminDocument | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCatId, setEditCatId] = useState('');
  const [editLang, setEditLang] = useState('Hindi');
  const [editAccess, setEditAccess] = useState<'FREE' | 'PREMIUM'>('FREE');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editPdfFile, setEditPdfFile] = useState<File | null>(null);
  const [editThumbFile, setEditThumbFile] = useState<File | null>(null);

  useEffect(() => {
    if (getToken()) {
      api
        .getProfile()
        .then((profile) => {
          setUser(profile);
          return refreshData();
        })
        .catch(() => {
          setToken(null);
        });
    }
  }, []);

  async function refreshData() {
    const [dash, cats, docs, usrs, plns, fests] = await Promise.all([
      api.getDashboard(),
      api.getCategories(),
      api.getDocuments(),
      api.getUsers(userSearch || undefined),
      api.getPlans(),
      api.getFestivals(),
    ]);
    setStats(dash);
    setCategories(cats);
    setDocuments(docs);
    setUsersList(usrs);
    setPlans(plns);
    setFestivals(fests);
    if (cats.length > 0 && !categoryId) {
      setCategoryId(cats[0].id);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(email, password);
      const isAdmin = res.user.roles.some((r) => r !== 'USER');
      if (!isAdmin) {
        throw new Error('Admin role required');
      }
      setToken(res.accessToken);
      setUser(res.user);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
  }

  async function handleCreateDocument(e: React.FormEvent) {
    e.preventDefault();
    if (!pdfFile) {
      setError('Please select a PDF file');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const pdfUpload = await api.uploadFile(pdfFile, 'pdf');
      let thumbnailKey: string | undefined;
      if (thumbFile) {
        const thumbUpload = await api.uploadFile(thumbFile, 'thumbnail');
        thumbnailKey = thumbUpload.storageKey;
      }
      await api.createDocument({
        title,
        description: description || undefined,
        categoryId,
        language,
        pdfKey: pdfUpload.storageKey,
        thumbnailKey,
        fileSize: pdfUpload.sizeBytes,
        accessType,
        isFeatured,
        displayOrder: 0,
      });
      setTitle('');
      setDescription('');
      setPdfFile(null);
      setThumbFile(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  }

  async function handlePreview(id: string) {
    try {
      const { previewUrl } = await api.getPreviewUrl(id);
      window.open(previewUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview failed');
    }
  }

  async function handlePublishToggle(doc: AdminDocument) {
    try {
      if (doc.status === 'PUBLISHED') {
        await api.unpublishDocument(doc.id);
      } else {
        await api.publishDocument(doc.id);
      }
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteDocument(id);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  function startEditDocument(doc: AdminDocument) {
    setEditingDoc(doc);
    setEditTitle(doc.title);
    setEditDesc(doc.description ?? '');
    setEditCatId(doc.categoryId);
    setEditLang(doc.language);
    setEditAccess(doc.accessType);
    setEditFeatured(doc.isFeatured);
    setEditPdfFile(null);
    setEditThumbFile(null);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingDoc) return;
    setError(null);
    setLoading(true);
    try {
      let pdfKey: string | undefined;
      let fileSize: number | undefined;
      let thumbnailKey: string | undefined;

      if (editPdfFile) {
        const uploadedPdf = await api.uploadFile(editPdfFile, 'pdf');
        pdfKey = uploadedPdf.storageKey;
        fileSize = uploadedPdf.sizeBytes;
      }
      if (editThumbFile) {
        const uploadedThumb = await api.uploadFile(editThumbFile, 'thumbnail');
        thumbnailKey = uploadedThumb.storageKey;
      }

      await api.updateDocument(editingDoc.id, {
        title: editTitle,
        description: editDesc,
        categoryId: editCatId,
        language: editLang,
        accessType: editAccess,
        isFeatured: editFeatured,
        ...(pdfKey ? { pdfKey, fileSize } : {}),
        ...(thumbnailKey ? { thumbnailKey } : {}),
      });

      setEditingDoc(null);
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update document');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.createCategory({
        name: catName,
        slug: catSlug,
        displayOrder: categories.length + 1,
      });
      setCatName('');
      setCatSlug('');
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category');
    }
  }

  if (!user) {
    return (
      <div className="login-wrap" style={{ gap: 20, flexWrap: 'wrap', padding: 16 }}>
        {loginMode === 'forgot' ? (
          <form
            className="card login-card"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setLoginInfo(null);
              setLoading(true);
              try {
                const res = await api.forgotPassword(email);
                setLoginInfo(res.message);
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to send reset link');
              } finally {
                setLoading(false);
              }
            }}
          >
            <h2 style={{ marginTop: 0, color: 'var(--maroon)' }}>Admin Forgot Password</h2>
            {error && <div className="error-banner">{error}</div>}
            {loginInfo && (
              <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 12px', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                {loginInfo}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label>
                Admin Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <button className="btn" type="submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setLoginMode('reset')}>
                Have a Reset Token?
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setLoginMode('login')}>
                Back to Login
              </button>
            </div>
          </form>
        ) : loginMode === 'reset' ? (
          <form
            className="card login-card"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              setLoginInfo(null);
              setLoading(true);
              try {
                const res = await api.resetPassword({
                  token: resetTokenInput.trim(),
                  newPassword: newPasswordInput,
                });
                setLoginInfo(res.message);
                setResetTokenInput('');
                setNewPasswordInput('');
                setLoginMode('login');
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to reset password');
              } finally {
                setLoading(false);
              }
            }}
          >
            <h2 style={{ marginTop: 0, color: 'var(--maroon)' }}>Admin Reset Password</h2>
            {error && <div className="error-banner">{error}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label>
                Reset Token
                <input value={resetTokenInput} onChange={(e) => setResetTokenInput(e.target.value)} required />
              </label>
              <label>
                New Password (min 8 chars)
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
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
              </label>
              <button className="btn" type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Update Password'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setLoginMode('login')}>
                Back to Login
              </button>
            </div>
          </form>
        ) : (
          <form className="card login-card" onSubmit={handleLogin}>
            <h2 style={{ marginTop: 0, color: 'var(--maroon)' }}>Bhakti Admin Portal</h2>
            {error && <div className="error-banner">{error}</div>}
            {loginInfo && (
              <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 12px', borderRadius: 8, marginBottom: 12, fontSize: 13 }}>
                {loginInfo}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label>
                Admin Email
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
              <label>
                Password
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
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
              </label>
              <button className="btn" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setError(null);
                  setLoginInfo(null);
                  setLoginMode('forgot');
                }}
              >
                Forgot / Reset Password?
              </button>
            </div>
          </form>
        )}

        <div className="card login-card" style={{ borderLeft: '4px solid #E58A24', background: '#FFF9EF' }}>
          <h3 style={{ marginTop: 0, color: 'var(--maroon)' }}>📋 Admin & Demo Login Notes</h3>
          <div style={{ fontSize: 13, marginBottom: 12, padding: 10, borderRadius: 8, background: '#fff', border: '1px solid #e5d8c5' }}>
            <div style={{ fontWeight: 700, color: 'var(--maroon)' }}>Super Admin Login</div>
            <div style={{ marginTop: 4 }}>Email: <code>admin@bhaktiapp.local</code></div>
            <div>Password: <code>Admin@123456</code></div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: 8, padding: '5px 10px', fontSize: 12 }}
              onClick={() => {
                setEmail('admin@bhaktiapp.local');
                setPassword('Admin@123456');
              }}
            >
              Fill Admin Credentials
            </button>
          </div>
          <div style={{ fontSize: 13, padding: 10, borderRadius: 8, background: '#fff', border: '1px solid #e5d8c5' }}>
            <div style={{ fontWeight: 700, color: '#E58A24' }}>Demo User (Main Website)</div>
            <div style={{ marginTop: 4 }}>Email: <code>demo@bhaktiapp.local</code></div>
            <div>Password: <code>Demo@123456</code></div>
            <div style={{ marginTop: 6, fontSize: 12 }}>
              Website: <a href="https://divyagranth.vibears.in" target="_blank" rel="noopener noreferrer">divyagranth.vibears.in</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">ॐ DivyaGranth Admin</div>
        <button className={`nav-btn ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
          Dashboard
        </button>
        <button className={`nav-btn ${tab === 'documents' ? 'active' : ''}`} onClick={() => setTab('documents')}>
          Devotional PDFs
        </button>
        <button className={`nav-btn ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>
          Categories
        </button>
        <button className={`nav-btn ${tab === 'content' ? 'active' : ''}`} onClick={() => setTab('content')}>
          Daily Content
        </button>
        <button className={`nav-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Users & Plans
        </button>
        <div style={{ marginTop: 'auto', padding: '12px 8px', fontSize: 12 }}>
          <div style={{ opacity: 0.85, marginBottom: 8 }}>{user.email}</div>
          <button className="btn btn-secondary" style={{ width: '100%', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main">
        {error && <div className="error-banner">{error}</div>}

        {tab === 'dashboard' && stats && (
          <>
            <h1 style={{ marginTop: 0 }}>Dashboard Overview</h1>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Users</div>
                <div className="stat-value">{stats.totalUsers}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Active Subscriptions</div>
                <div className="stat-value">{stats.activeSubscriptions}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Published PDFs</div>
                <div className="stat-value">{stats.totalPublishedPdfs}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Views</div>
                <div className="stat-value">{stats.totalViews}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">AI Requests</div>
                <div className="stat-value">{stats.aiUsage.totalRequests}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Revenue (INR)</div>
                <div className="stat-value">₹{stats.paymentSummary.totalRevenueInr}</div>
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>Most Read Documents</h3>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Access</th>
                    <th>Status</th>
                    <th>Views</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.mostReadDocuments.map((d) => (
                    <tr key={d.id}>
                      <td>{d.title}</td>
                      <td>{d.accessType}</td>
                      <td>{d.status}</td>
                      <td>{d.viewCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'documents' && (
          <>
            <h1 style={{ marginTop: 0 }}>Devotional PDF Management</h1>
            <form className="card" onSubmit={handleCreateDocument}>
              <h3 style={{ marginTop: 0 }}>Upload New Document (Draft)</h3>
              <div className="form-grid">
                <label>
                  Title
                  <input value={title} onChange={(e) => setTitle(e.target.value)} required />
                </label>
                <label>
                  Category
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Language
                  <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="Hindi">Hindi</option>
                    <option value="Sanskrit">Sanskrit</option>
                    <option value="English">English</option>
                    <option value="Hinglish">Hinglish</option>
                  </select>
                </label>
                <label>
                  Access Type
                  <select value={accessType} onChange={(e) => setAccessType(e.target.value as 'FREE' | 'PREMIUM')}>
                    <option value="FREE">Free</option>
                    <option value="PREMIUM">Premium</option>
                  </select>
                </label>
                <label>
                  PDF File
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                    required
                  />
                </label>
                <label>
                  Cover Thumbnail (optional)
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setThumbFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              <label style={{ marginTop: 12 }}>
                Description
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
              </label>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
                <label style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Mark as Featured
                </label>
                <button className="btn" type="submit" disabled={loading}>
                  {loading ? 'Uploading...' : 'Save as Draft'}
                </button>
              </div>
            </form>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>All Documents ({documents.length})</h3>
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Language</th>
                    <th>Access</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td>{doc.title}</td>
                      <td>{doc.category.name}</td>
                      <td>{doc.language}</td>
                      <td>
                        <span className={`badge ${doc.accessType === 'PREMIUM' ? 'badge-premium' : ''}`}>
                          {doc.accessType}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${doc.status === 'PUBLISHED' ? 'badge-published' : 'badge-draft'}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary" onClick={() => handlePreview(doc.id)}>
                          Preview
                        </button>
                        <button className="btn btn-secondary" onClick={() => startEditDocument(doc)}>
                          Edit / Replace PDF
                        </button>
                        <button className="btn" onClick={() => handlePublishToggle(doc)}>
                          {doc.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button className="btn btn-danger" onClick={() => handleDelete(doc.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editingDoc && (
              <div className="modal-backdrop" onClick={() => setEditingDoc(null)}>
                <form
                  className="modal-card"
                  onSubmit={handleSaveEdit}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <h3 style={{ margin: 0, color: 'var(--maroon)' }}>
                      Edit / Replace PDF: {editingDoc.title}
                    </h3>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditingDoc(null)}>
                      ✕ Close
                    </button>
                  </div>
                  <div className="form-grid">
                    <label>
                      Title
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
                    </label>
                    <label>
                      Master Category
                      <select value={editCatId} onChange={(e) => setEditCatId(e.target.value)} required>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Language
                      <select value={editLang} onChange={(e) => setEditLang(e.target.value)}>
                        <option value="Hindi">Hindi</option>
                        <option value="Sanskrit">Sanskrit</option>
                        <option value="English">English</option>
                        <option value="Hinglish">Hinglish</option>
                      </select>
                    </label>
                    <label>
                      Access Type
                      <select value={editAccess} onChange={(e) => setEditAccess(e.target.value as 'FREE' | 'PREMIUM')}>
                        <option value="FREE">Free</option>
                        <option value="PREMIUM">Premium</option>
                      </select>
                    </label>
                    <label>
                      Replace PDF File (Optional)
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(e) => setEditPdfFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    <label>
                      Replace Thumbnail (Optional)
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => setEditThumbFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>
                  <label style={{ marginTop: 12 }}>
                    Description / Topics
                    <textarea rows={3} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                  </label>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                    <label style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={editFeatured}
                        onChange={(e) => setEditFeatured(e.target.checked)}
                      />
                      Mark as Featured
                    </label>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setEditingDoc(null)}>
                        Cancel
                      </button>
                      <button className="btn" type="submit" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </>
        )}

        {tab === 'categories' && (
          <>
            <h1 style={{ marginTop: 0 }}>Devotional Categories</h1>
            <form className="card" onSubmit={handleCreateCategory}>
              <div className="form-grid">
                <label>
                  Name
                  <input value={catName} onChange={(e) => setCatName(e.target.value)} required />
                </label>
                <label>
                  Slug (lowercase-hyphen)
                  <input value={catSlug} onChange={(e) => setCatSlug(e.target.value)} required />
                </label>
              </div>
              <button className="btn" style={{ marginTop: 12 }} type="submit">
                Add Category
              </button>
            </form>

            <div className="card">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Name</th>
                    <th>Slug</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c.id}>
                      <td>{c.displayOrder}</td>
                      <td>{c.name}</td>
                      <td>{c.slug}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'content' && (
          <>
            <h1 style={{ marginTop: 0 }}>Daily Content & Festivals</h1>
            {contentMsg && (
              <div style={{ background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: 8, marginBottom: 14 }}>
                {contentMsg}
              </div>
            )}
            <form
              className="card"
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                try {
                  await api.upsertDailyShloka({
                    sanskritText: shlokaText,
                    meaningHi: shlokaHi,
                    meaningEn: shlokaEn,
                    source: shlokaSource || undefined,
                    displayDate: new Date().toISOString(),
                  });
                  setContentMsg('Daily Shloka updated for today!');
                  setShlokaText('');
                  setShlokaHi('');
                  setShlokaEn('');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Failed');
                }
              }}
            >
              <h3 style={{ marginTop: 0 }}>Publish Today&apos;s Daily Shloka</h3>
              <div className="form-grid">
                <label>
                  Sanskrit Shloka
                  <textarea rows={2} value={shlokaText} onChange={(e) => setShlokaText(e.target.value)} required />
                </label>
                <label>
                  Hindi Meaning
                  <textarea rows={2} value={shlokaHi} onChange={(e) => setShlokaHi(e.target.value)} required />
                </label>
                <label>
                  English Meaning
                  <textarea rows={2} value={shlokaEn} onChange={(e) => setShlokaEn(e.target.value)} required />
                </label>
                <label>
                  Source
                  <input value={shlokaSource} onChange={(e) => setShlokaSource(e.target.value)} placeholder="Bhagavad Gita 2.47" />
                </label>
              </div>
              <button className="btn" style={{ marginTop: 12 }} type="submit">
                Publish Daily Shloka
              </button>
            </form>

            <form
              className="card"
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                try {
                  await api.createThought({ title: thoughtTitle, body: thoughtBody, language: 'Hindi' });
                  setContentMsg('Daily Devotional Thought published!');
                  setThoughtTitle('');
                  setThoughtBody('');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Failed');
                }
              }}
            >
              <h3 style={{ marginTop: 0 }}>Publish Devotional Thought</h3>
              <div className="form-grid">
                <label>
                  Title
                  <input value={thoughtTitle} onChange={(e) => setThoughtTitle(e.target.value)} required />
                </label>
                <label>
                  Thought Body
                  <textarea rows={2} value={thoughtBody} onChange={(e) => setThoughtBody(e.target.value)} required />
                </label>
              </div>
              <button className="btn" style={{ marginTop: 12 }} type="submit">
                Publish Thought
              </button>
            </form>

            <form
              className="card"
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                try {
                  await api.createFestival({
                    name: festName,
                    description: festDesc.trim() || undefined,
                    poojaVidhi: festVidhi.trim() || undefined,
                    festivalDate: new Date(festDate).toISOString(),
                  });
                  setContentMsg('Festival added!');
                  setFestName('');
                  setFestDate('');
                  setFestDesc('');
                  setFestVidhi('');
                  await refreshData();
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Failed');
                }
              }}
            >
              <h3 style={{ marginTop: 0 }}>Add Upcoming Festival</h3>
              <div className="form-grid">
                <label>
                  Festival Name
                  <input value={festName} onChange={(e) => setFestName(e.target.value)} required />
                </label>
                <label>
                  Date
                  <input type="date" value={festDate} onChange={(e) => setFestDate(e.target.value)} required />
                </label>
                <label>
                  Description
                  <input
                    value={festDesc}
                    onChange={(e) => setFestDesc(e.target.value)}
                    placeholder="Short description in Hindi or English"
                  />
                </label>
                <label>
                  Pooja Vidhi (Optional)
                  <input
                    value={festVidhi}
                    onChange={(e) => setFestVidhi(e.target.value)}
                    placeholder="Recommended mantra, vrat or pooja"
                  />
                </label>
              </div>
              <button className="btn" style={{ marginTop: 12 }} type="submit">
                Add Festival
              </button>
            </form>

            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={{ marginTop: 0 }}>Upcoming & Scheduled Festivals ({festivals.length})</h3>
              {festivals.length === 0 ? (
                <div style={{ color: '#6b7280' }}>No festivals added yet.</div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Festival</th>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {festivals.map((f) => (
                      <tr key={f.id}>
                        <td><strong>{f.name}</strong></td>
                        <td>{new Date(f.festivalDate).toLocaleDateString()}</td>
                        <td style={{ fontSize: 13 }}>{f.description || '—'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ color: '#b91c1c', padding: '4px 10px', fontSize: 12 }}
                            onClick={async () => {
                              try {
                                await api.deleteFestival(f.id);
                                setContentMsg('Festival deleted.');
                                await refreshData();
                              } catch (err) {
                                setError(err instanceof Error ? err.message : 'Failed to delete');
                              }
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'users' && (
          <>
            <h1 style={{ marginTop: 0 }}>Users & Subscription Plans</h1>
            <div className="card" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                placeholder="Search user by email or name..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <button className="btn" onClick={() => refreshData()}>
                Search
              </button>
            </div>
            <div className="card">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Roles</th>
                    <th>AI Credits</th>
                    <th>Active Plan</th>
                    <th>Manage Plan</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u) => {
                    const chosenPlan = selectedPlanByUser[u.id] ?? 'MONTHLY';
                    return (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.fullName || 'User'}</strong>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{u.email}</div>
                        </td>
                        <td style={{ fontSize: 12 }}>{u.roles.join(', ')}</td>
                        <td style={{ fontSize: 12 }}>
                          {u.credits
                            ? `${u.credits.explanationCredits} exp / ${u.credits.imageCredits} img`
                            : 'N/A'}
                        </td>
                        <td>
                          {u.activeSubscription ? (
                            <span className="badge badge-published">
                              {u.activeSubscription.planName} ({u.activeSubscription.planCode})
                            </span>
                          ) : (
                            <span className="badge badge-draft">FREE</span>
                          )}
                        </td>
                        <td style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <select
                            style={{ width: 'auto' }}
                            value={chosenPlan}
                            onChange={(e) =>
                              setSelectedPlanByUser((prev) => ({
                                ...prev,
                                [u.id]: e.target.value as 'TRIAL_7D' | 'STARTER_30D' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'UNLIMITED_MONTHLY',
                              }))
                            }
                          >
                            {plans.map((p) => (
                              <option key={p.code} value={p.code}>
                                {p.name} (₹{p.priceInr})
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn"
                            onClick={async () => {
                              setError(null);
                              try {
                                await api.activateUserPlan(u.id, chosenPlan);
                                await refreshData();
                              } catch (err) {
                                setError(err instanceof Error ? err.message : 'Activation failed');
                              }
                            }}
                          >
                            Activate
                          </button>
                          {u.activeSubscription && (
                            <button
                              className="btn btn-danger"
                              onClick={async () => {
                                setError(null);
                                try {
                                  await api.deactivateUserPlan(u.id);
                                  await refreshData();
                                } catch (err) {
                                  setError(err instanceof Error ? err.message : 'Deactivation failed');
                                }
                              }}
                            >
                              Deactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
