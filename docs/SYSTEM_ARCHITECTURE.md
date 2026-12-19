# System Architecture

## High-Level Modular Architecture

```text
+-------------------+       +-------------------+
|  Mobile App       |       |  Web Admin Panel  |
|  (Expo / RN / TS) |       |  (React / Vite)   |
+---------+---------+       +---------+---------+
          |                           |
          +-------------+-------------+
                        | HTTPS / REST (/api/v1)
                        v
          +-------------+-------------+
          |   Node.js + Express + TS  |
          |   Modular API Backend     |
          +--+----+-----+----+----+---+
             |    |     |    |    |
     +-------+    |     |    |    +--------+
     v            v     v    v             v
+---------+ +------+ +----+ +-------+ +----------+
|Postgres | |Redis | |R2/ | |Open   | |Payment   |
|(Prisma) | |BullMQ| |GCS | |Router | |Providers |
+---------+ +------+ +----+ +-------+ +----------+
```

## Module Boundaries (`backend/src`)
- `config/`: Environment validation, constants, logger.
- `middleware/`: Auth (JWT), RBAC (`requireRole`), rate limiting, error handling, request validation (Zod).
- `modules/auth/`: Registration, login, logout, profile, token refresh.
- `modules/library/`: Public/user devotional categories, documents, search, featured, signed view URLs.
- `modules/admin/`: Admin document CRUD, upload URLs, publish/unpublish, categories, daily content, analytics, audit logs.
- `modules/reading/`: Sessions, progress, bookmarks, highlights, notes.
- `modules/ai/`: OpenRouter gateway, text & image adapters, credit wallet, usage ledger.
- `modules/payments/`: Payment provider abstraction, Razorpay web orders/subscriptions/webhooks, Android Play Billing verification.
- `modules/audio/`: Bhajan/Aarti catalogue, playlists, favorites.
- `services/storage/`: Signed URL & upload validation abstraction (Cloudflare R2 / GCS / local dev fallback).
- `jobs/`: BullMQ workers (monthly credit reset, analytics aggregation, webhook retries).
