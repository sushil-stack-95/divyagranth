# Database Schema

Database: **PostgreSQL 16** managed via **Prisma ORM**.

## Core Table Groups
1. **Authentication & Users:** `users`, `user_profiles`, `user_roles`, `user_sessions`
2. **Devotional Library:** `devotional_categories`, `devotional_documents`, `document_views`, `document_uploads`, `devotional_content`, `daily_shlokas`, `festivals`
3. **User Reading:** `user_books`, `bookmarks`, `highlights`, `reading_notes`, `reading_sessions`, `learning_streaks`, `daily_goals`
4. **AI & Credits:** `ai_requests`, `ai_usage`, `ai_credit_wallets`, `ai_credit_transactions`, `ai_model_configs`
5. **Payments & Subscriptions:** `subscription_plans`, `subscriptions`, `payment_transactions`, `payment_webhook_events`
6. **Audio:** `bhajans`, `playlists`, `playlist_items`, `audio_favorites`
7. **System:** `notification_preferences`, `sync_metadata`, `admin_activity_logs`

## Key Policies
- **UUIDs** for primary keys across all tables.
- **Soft deletes** (`deleted_at`) on `users`, `devotional_documents`, `user_books`, `bhajans`.
- **Timestamps** (`created_at`, `updated_at`) on all mutable entities.
- **Indexes** on `category_id`, `status`, `language`, `is_featured`, `user_id`, and `created_at` for fast library filtering and analytics.
- **Source of Truth:** `backend/prisma/schema.prisma`.
