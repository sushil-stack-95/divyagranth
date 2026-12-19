# Admin Panel Specification

## Roles & Permissions (Server-Side Enforced)
- **SUPER_ADMIN:** Full access to all modules, admin user management, system config, AI model configs.
- **CONTENT_ADMIN:** Manage PDFs, categories, daily shlokas, devotional thoughts, festivals, audio metadata.
- **SUPPORT_ADMIN:** View user profiles, reading/AI support diagnostics.
- **FINANCE_ADMIN:** View payments, subscriptions, revenue & AI cost reports.

## PDF Publishing Workflow
`Admin Login -> Create Document -> Upload PDF -> Upload Thumbnail -> Add Metadata -> Preview -> Publish -> User App Library`

## Required Admin Capabilities
1. Upload PDF & cover/thumbnail (validated for MIME type, extension, size).
2. Set title, description, category, language, free/premium access, featured flag, display order.
3. Save as Draft, Publish, Unpublish, Replace PDF, Soft-Delete, Preview PDF before publishing.
4. Dashboard metrics: total users, active subscriptions, total published PDFs, views/downloads, most-read documents, AI usage, payment summary.
