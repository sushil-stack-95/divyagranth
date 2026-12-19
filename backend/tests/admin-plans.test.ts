import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();
const targetEmail = `plan_user_${Date.now()}@bhaktiapp.local`;
let adminToken = '';
let targetUserId = '';

describe('Admin User Plan Activate & Deactivate API', () => {
  before(async () => {
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@bhaktiapp.local',
      password: 'Admin@123456',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.accessToken;

    const reg = await request(app).post('/api/v1/auth/register').send({
      email: targetEmail,
      password: 'PlanUser123!',
      fullName: 'Plan Test User',
    });
    assert.equal(reg.status, 201);
    targetUserId = reg.body.data.user.id;
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { id: targetUserId } });
    await prisma.$disconnect();
  });

  it('activates and deactivates a user subscription plan', async () => {
    const activateRes = await request(app)
      .post(`/api/v1/admin/users/${targetUserId}/subscription/activate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ planCode: 'MONTHLY' });
    assert.equal(activateRes.status, 200);
    assert.equal(activateRes.body.data.status, 'ACTIVE');

    const usersRes = await request(app)
      .get(`/api/v1/admin/users?q=${encodeURIComponent(targetEmail)}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(usersRes.status, 200);
    assert.equal(usersRes.body.data[0].activeSubscription.planCode, 'MONTHLY');
    assert.equal(usersRes.body.data[0].credits.explanationCredits, 100);

    const deactivateRes = await request(app)
      .post(`/api/v1/admin/users/${targetUserId}/subscription/deactivate`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(deactivateRes.status, 200);

    const usersAfter = await request(app)
      .get(`/api/v1/admin/users?q=${encodeURIComponent(targetEmail)}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(usersAfter.body.data[0].activeSubscription, null);
    assert.equal(usersAfter.body.data[0].credits.explanationCredits, 5);
  });
});
