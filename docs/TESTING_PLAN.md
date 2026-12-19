# Testing Plan

1. **Unit Tests:** Auth password/JWT helpers, RBAC guards, storage file validators, AI credit atomic wallet logic, Razorpay signature verification.
2. **API Integration Tests (Vitest + Supertest against PostgreSQL):**
   - Auth register/login/profile/logout
   - Admin PDF upload, metadata update, publish/unpublish, soft-delete
   - Role authorization (rejecting non-admin or wrong-role requests with `403`)
   - User library listing, search, language filter, signed view-url access control
3. **Admin Panel & Mobile Tests:** Component/smoke tests, E2E publishing flow (`Admin Publish -> Mobile Library Fetch`).
4. **Security & Performance:** Rate limit verification, invalid MIME upload rejection, signed URL expiration.
