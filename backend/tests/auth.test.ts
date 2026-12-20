import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();
const testEmail = `test_${Date.now()}@bhaktiapp.local`;

describe('Health & Auth API (Phase 1)', () => {
  after(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  it('GET /health returns ok and connected database', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok', database: 'connected' });
  });

  it('POST /api/v1/auth/register creates user and returns tokens', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: testEmail,
      password: 'TestPassword123!',
      fullName: 'Devotee Test',
      preferredLanguage: 'hi',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testEmail);
    assert.ok(res.body.data.user.roles.includes('USER'));
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);
  });

  it('POST /api/v1/auth/login authenticates user and GET /profile returns profile', async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: testEmail,
      password: 'TestPassword123!',
    });

    assert.equal(loginRes.status, 200);
    const token = loginRes.body.data.accessToken;

    const profileRes = await request(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.data.email, testEmail);
    assert.equal(profileRes.body.data.credits.explanationCredits, 5);
  });

  it('GET /api/v1/auth/profile rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/v1/auth/profile');
    assert.equal(res.status, 401);
  });

  it('supports forgot-password and reset-password flow', async () => {
    const forgotRes = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: testEmail });
    assert.equal(forgotRes.status, 200);
    const resetToken = forgotRes.body.data.testResetToken;
    assert.ok(resetToken);

    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, newPassword: 'NewPassword@123' });
    assert.equal(resetRes.status, 200);

    const loginNewRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testEmail, password: 'NewPassword@123' });
    assert.equal(loginNewRes.status, 200);
    assert.ok(loginNewRes.body.data.accessToken);
  });
});
