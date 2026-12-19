import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';
import { deleteFile } from '../src/services/storage/storage.service';

const app = createApp();
const normalEmail = `reader_${Date.now()}@bhaktiapp.local`;
let adminToken = '';
let userToken = '';
let categoryId = '';
let uploadedPdfKey = '';
let createdDocId = '';
let premiumDocId = '';

describe('Admin PDF & User Devotional Library API (Phase 2)', () => {
  before(async () => {
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@bhaktiapp.local',
      password: 'Admin@123456',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.accessToken;

    const userReg = await request(app).post('/api/v1/auth/register').send({
      email: normalEmail,
      password: 'ReaderPassword123!',
      fullName: 'Reader User',
    });
    assert.equal(userReg.status, 201);
    userToken = userReg.body.data.accessToken;

    const catsRes = await request(app).get('/api/v1/library/categories');
    assert.equal(catsRes.status, 200);
    assert.ok(catsRes.body.data.length >= 11);
    categoryId = catsRes.body.data[0].id;
  });

  after(async () => {
    if (createdDocId) {
      await prisma.devotionalDocument.deleteMany({ where: { id: { in: [createdDocId, premiumDocId].filter(Boolean) } } });
    }
    if (uploadedPdfKey) {
      await prisma.documentUpload.deleteMany({ where: { storageKey: uploadedPdfKey } });
      await deleteFile(uploadedPdfKey);
    }
    await prisma.user.deleteMany({ where: { email: normalEmail } });
    await prisma.$disconnect();
  });

  it('rejects non-admin user from admin endpoints with 403', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(res.status, 403);
  });

  it('validates uploaded file MIME/extension and uploads valid PDF', async () => {
    const badRes = await request(app)
      .post('/api/v1/admin/documents/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('purpose', 'pdf')
      .attach('file', Buffer.from('not-a-pdf'), { filename: 'malware.exe', contentType: 'application/x-msdownload' });
    assert.equal(badRes.status, 400);

    const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const okRes = await request(app)
      .post('/api/v1/admin/documents/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('purpose', 'pdf')
      .attach('file', pdfBytes, { filename: 'hanuman-chalisa.pdf', contentType: 'application/pdf' });

    assert.equal(okRes.status, 201);
    uploadedPdfKey = okRes.body.data.storageKey;
    assert.ok(uploadedPdfKey.startsWith('pdf/'));
  });

  it('creates draft document (hidden from public), previews, publishes, and serves signed PDF', async () => {
    const createRes = await request(app)
      .post('/api/v1/admin/documents')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Shri Hanuman Chalisa Test',
        description: 'Sacred hymn to Lord Hanuman',
        categoryId,
        language: 'Hindi',
        pdfKey: uploadedPdfKey,
        fileSize: 128,
        accessType: 'FREE',
        isFeatured: true,
      });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.status, 'DRAFT');
    createdDocId = createRes.body.data.id;

    // Draft should NOT appear in public library
    const publicBefore = await request(app).get('/api/v1/library/search?q=Hanuman Chalisa Test');
    assert.equal(publicBefore.status, 200);
    assert.equal(publicBefore.body.data.items.length, 0);

    // Admin preview URL works before publishing
    const previewRes = await request(app)
      .get(`/api/v1/admin/documents/${createdDocId}/preview-url`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(previewRes.status, 200);
    assert.ok(previewRes.body.data.previewUrl.startsWith('/api/v1/storage/signed/'));

    // Publish document
    const pubRes = await request(app)
      .post(`/api/v1/admin/documents/${createdDocId}/publish`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(pubRes.status, 200);
    assert.equal(pubRes.body.data.status, 'PUBLISHED');

    // Now visible in public library
    const publicAfter = await request(app).get('/api/v1/library/search?q=Hanuman Chalisa Test');
    assert.equal(publicAfter.status, 200);
    assert.equal(publicAfter.body.data.items.length, 1);

    // Fetch signed view URL and download PDF bytes
    const viewRes = await request(app).get(`/api/v1/library/documents/${createdDocId}/view-url`);
    assert.equal(viewRes.status, 200);

    const signedFileRes = await request(app).get(viewRes.body.data.viewUrl);
    assert.equal(signedFileRes.status, 200);
    assert.equal(signedFileRes.headers['content-type'], 'application/pdf');
  });

  it('enforces PREMIUM access control on view-url', async () => {
    const createRes = await request(app)
      .post('/api/v1/admin/documents')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Premium Gita Commentary',
        categoryId,
        language: 'Sanskrit',
        pdfKey: uploadedPdfKey,
        accessType: 'PREMIUM',
      });
    premiumDocId = createRes.body.data.id;

    await request(app)
      .post(`/api/v1/admin/documents/${premiumDocId}/publish`)
      .set('Authorization', `Bearer ${adminToken}`);

    const userViewRes = await request(app)
      .get(`/api/v1/library/documents/${premiumDocId}/view-url`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(userViewRes.status, 403);
  });
});
