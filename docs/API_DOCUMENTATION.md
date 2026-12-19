# API Documentation

Base URL: `/api/v1`

## Authentication
- `POST /auth/register` – Register a new user
- `POST /auth/login` – Login (returns access & refresh JWTs)
- `POST /auth/logout` – Revoke current session
- `GET /auth/profile` – Get authenticated user profile & roles

## Devotional Library (User)
- `GET /library/categories` – List active devotional categories
- `GET /library/documents` – List published documents (filter by `category`, `language`, `accessType`, `page`, `limit`)
- `GET /library/documents/:id` – Get document metadata
- `GET /library/documents/:id/view-url` – Get short-lived signed PDF URL (enforces free/premium access)
- `GET /library/featured` – List featured & popular documents
- `GET /library/search?q=...` – Search published documents by title/description

## Admin PDF & Content Management
- `POST /admin/documents/upload-url` – Get signed upload URL or upload token
- `POST /admin/documents` – Create document record (draft)
- `GET /admin/documents` – List all documents (including drafts)
- `PATCH /admin/documents/:id` – Update metadata or replace PDF
- `POST /admin/documents/:id/publish` – Publish document
- `POST /admin/documents/:id/unpublish` – Unpublish document
- `DELETE /admin/documents/:id` – Soft-delete document
- `POST /admin/categories` / `PATCH /admin/categories/:id` – Manage categories

## Reader, AI, Payments, Audio
- `POST /reading/sessions`, `GET /reading/progress`, `POST /bookmarks`, `GET /bookmarks`, `POST /highlights`, `POST /notes`
- `POST /ai/explain`, `POST /ai/summarize`, `POST /ai/generate-background`, `GET /ai/usage`, `GET /ai/credits`
- `POST /payments/create-order`, `POST /payments/verify`, `POST /payments/create-subscription`, `GET /subscriptions/status`, `POST /webhooks/razorpay`
- `GET /bhajans`, `GET /aarti`, `GET /playlists`
