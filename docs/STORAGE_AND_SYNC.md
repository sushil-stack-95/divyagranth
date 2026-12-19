# Storage and Sync

## Server Storage (Private Object Storage)
- Providers: Cloudflare R2 or Google Cloud Storage (with local disk signed-URL provider for local development).
- Stores: Admin-uploaded PDFs, PDF cover thumbnails, authorized audio files.
- Access: Short-lived signed URLs only (`GET /api/v1/library/documents/:id/view-url`). Never expose permanent private URLs.
- Validation: MIME type (`application/pdf`, `image/jpeg`, `image/png`, `image/webp`), extension, max file size, authenticated role permissions, malware scan hook.
- Privacy: Extracted PDF text / OCR is never stored permanently on the server without explicit consent-based feature need.

## Device Storage (SQLite + FileSystem)
- Generated quote images, downloaded audio, reading progress, bookmarks, notes, highlights, local explanation cache, personal PDFs.
- Sync metadata (`sync_metadata`) tracks incremental sync for authenticated users.
