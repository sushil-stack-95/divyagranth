# Daily Devotional Companion (Bhakti App)

AI-powered devotional reading, learning, audio, and quote creation platform.

**Core Journey:** `Read -> Understand -> Learn -> Create -> Listen -> Share`

## Repository Structure

```text
bhakti-app/
├── backend/                  # Node.js + Express + TypeScript + Prisma API server
├── admin/                    # Web-based Admin Panel (React + Vite + TypeScript)
├── mobile/                   # React Native + Expo + TypeScript mobile app
├── docs/                     # Architecture & feature specifications
├── docker-compose.yml        # Local PostgreSQL (5434) + Redis (6381)
├── DEVELOPMENT_STATUS.md     # Current phase & milestone status
└── TASK_CHECKLIST.md         # Phase-by-phase implementation checklist
```

## Quick Start (Local Development)

1. **Start PostgreSQL and Redis**
   ```bash
   npm run db:up
   ```
2. **Backend Setup**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npx prisma migrate dev
   npx prisma db seed
   npm run dev
   ```
3. **Admin Panel Setup**
   ```bash
   cd admin
   npm install
   npm run dev
   ```
4. **Mobile App Setup**
   ```bash
   cd mobile
   npm install
   npx expo start
   ```

## Documentation Index

- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [UI/UX Guidelines](docs/UI_UX_GUIDELINES.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Admin Panel Specification](docs/ADMIN_PANEL_SPECIFICATION.md)
- [Devotional Library Specification](docs/DEVOTIONAL_LIBRARY_SPECIFICATION.md)
- [PDF Reader Implementation](docs/PDF_READER_IMPLEMENTATION.md)
- [AI Integration (OpenRouter)](docs/AI_INTEGRATION.md)
- [Storage and Sync](docs/STORAGE_AND_SYNC.md)
- [Payment and Subscription](docs/PAYMENT_AND_SUBSCRIPTION.md)
- [Monetization](docs/MONETIZATION.md)
- [Security and Privacy](docs/SECURITY_AND_PRIVACY.md)
- [Testing Plan](docs/TESTING_PLAN.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Development Status](DEVELOPMENT_STATUS.md)
- [Task Checklist](TASK_CHECKLIST.md)
