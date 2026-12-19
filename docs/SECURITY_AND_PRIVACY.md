# Security and Privacy

- **Authentication:** Short-lived JWT access tokens + refresh tokens (`user_sessions`), bcrypt password hashing.
- **Authorization:** Server-side RBAC middleware on every admin route (`SUPER_ADMIN`, `CONTENT_ADMIN`, `SUPPORT_ADMIN`, `FINANCE_ADMIN`).
- **Storage Security:** Private buckets, short-lived signed URLs, strict MIME/extension/size validation.
- **API Protection:** Helmet, CORS allowlist, Zod input validation, per-route rate limiting, structured error logging.
- **Payment Security:** HMAC signature verification for Razorpay orders and webhooks with idempotency checks.
- **User Privacy:** Minimal PDF text sent to AI only on explicit user action with consent; full user data deletion endpoint supported.
