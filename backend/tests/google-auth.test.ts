import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';
import { loginWithGoogle } from '../src/modules/auth/auth.service';

const app = createApp();
const googleEmail = `google_user_${Date.now()}@gmail.com`;
const googleSub = `google_sub_${Date.now()}`;

describe('Google OAuth 2.0 Login API', () => {
  after(async () => {
    await prisma.user.deleteMany({ where: { email: googleEmail } });
    await prisma.$disconnect();
  });

  it('GET /api/v1/auth/oauth-config returns OAuth client config', async () => {
    const res = await request(app).get('/api/v1/auth/oauth-config');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok('googleClientId' in res.body.data);
  });

  it('POST /api/v1/auth/google validates idToken', async () => {
    const res = await request(app).post('/api/v1/auth/google').send({ idToken: 'short' });
    assert.equal(res.status, 400);
  });

  it('loginWithGoogle creates new user on first login and logs in on repeat login', async () => {
    const mockVerifier = async () => ({
      sub: googleSub,
      email: googleEmail,
      email_verified: true,
      name: 'Google Devotee',
      aud: 'test-client-id',
    });

    const first = await loginWithGoogle({ idToken: 'valid-mock-token-12345' }, mockVerifier);
    assert.equal(first.user.email, googleEmail);
    assert.ok(first.accessToken);
    assert.ok(first.user.referralCode?.startsWith('BHAKTI-'));

    const second = await loginWithGoogle({ idToken: 'valid-mock-token-12345' }, mockVerifier);
    assert.equal(second.user.id, first.user.id);
    assert.ok(second.accessToken);
  });
});
