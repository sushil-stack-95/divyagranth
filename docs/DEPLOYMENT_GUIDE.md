# Deployment Guide

## Components
- **Backend API:** Node.js 24+ container (Docker) behind HTTPS reverse proxy (Nginx/Cloudflare).
- **Database:** Managed PostgreSQL 16 with automated daily backups (`npx prisma migrate deploy` on release).
- **Cache/Queue:** Managed Redis 7 for BullMQ workers and rate limiting.
- **Object Storage:** Private Cloudflare R2 or Google Cloud Storage bucket with CORS configured for Admin Panel direct uploads.
- **Admin Panel:** Static build (`npm run build`) deployed to Cloudflare Pages / Vercel / Nginx.
- **Mobile App:** Expo EAS Build (`eas build --platform android`) for Play Store AAB.
