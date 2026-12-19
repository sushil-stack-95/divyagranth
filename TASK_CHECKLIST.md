# Task Checklist

## Phase 1 – Project Foundation
- [x] Inspect existing repository
- [x] Configure Docker PostgreSQL & Redis
- [x] Create required repository documentation (19 files)
- [x] Configure backend (Node.js + Express + TypeScript + Prisma)
- [x] Define full PostgreSQL schema & run initial migration
- [x] Implement JWT authentication & role-based access control (RBAC)
- [x] Write backend unit/integration tests for auth & health
- [x] Update `DEVELOPMENT_STATUS.md`

## Phase 2 – Devotional Library & Admin Panel
- [x] Admin login & role protection (`SUPER_ADMIN`, `CONTENT_ADMIN`, `SUPPORT_ADMIN`, `FINANCE_ADMIN`)
- [x] Category management API & UI
- [x] Storage provider abstraction (R2/GCS + local dev fallback) with signed URLs
- [x] PDF & thumbnail upload validation (MIME, size, extension)
- [x] Draft / Publish / Unpublish / Preview / Delete workflow
- [x] User Devotional Library APIs (categories, documents, featured, search, view-url)
- [x] Web Admin Panel UI (Dashboard, Documents, Categories)
- [x] Mobile app base navigation (`Home | Granth | Create | Bhajan | Profile`) & Devotional Library screen

## Phase 3 – PDF Reader
- [x] Reading sessions, bookmarks, highlights, notes APIs
- [x] User Web App (`web/`) with in-browser PDF Reader, dark mode, bookmarks, notes, and local Personal PDF support
- [x] Mobile Reader screen (`mobile/app/reader/[id].tsx`) with contextual selection bar & SQLite progress persistence

## Phase 4 – AI Integration
- [x] OpenRouter centralized gateway (text & image adapters with retry strategy)
- [x] Explain selected text, summarize, translate (Hindi/English/Hinglish)
- [x] AI credit wallet, atomic deduction, failure credit protection, rate limiting
- [x] Integrated into Web & Mobile PDF Reader UI

## Phase 5 – AI Quote Studio
- [x] AI background generation (1:1, 9:16, 16:9) UI
- [x] Native & Web Canvas Devanagari typography overlay
- [x] Save & share generated images
- [x] Mobile Auth & 10+25 Referral UI (`mobile/app/(tabs)/profile.tsx`)

## Phase 6 – Learning Tracker
- [x] Active reading session tracking (pause on background/close)
- [x] Daily goals, streaks, weekly/monthly reports

## Phase 7 – Audio & Daily Content
- [x] Bhajan & Aarti catalogue, playlists, favorites, offline downloads
- [x] Daily Shloka, Devotional Thought, Festival Updates
- [x] Admin Daily Content management UI (`admin/`)

## Phase 8 – Monetization
- [x] Payment abstraction (Razorpay web + Play Billing Android compliance)
- [x] Subscription plans (₹99/mo, ₹249/3mo, ₹699/yr) & verified webhooks

## Phase 9 – Testing & Launch
- [x] Full API, mobile, admin, payment, security, and performance testing
- [x] Account deletion & privacy compliance (`DELETE /api/v1/auth/account`)
- [x] Play Store preparation (`mobile/eas.json`)
