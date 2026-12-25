import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';
import { prisma } from '../src/config/prisma';

const app = createApp();
const testEmail = `pay_user_${Date.now()}@bhaktiapp.local`;
let token = '';
let userId = '';

describe('Phase 8 (Payments & Subscriptions) & Phase 9 (Account Deletion)', () => {
  before(async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      email: testEmail,
      password: 'Password123!',
      fullName: 'Payment Tester',
    });
    assert.equal(reg.status, 201);
    token = reg.body.data.accessToken;
    userId = reg.body.data.user.id;
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.paymentWebhookEvent.deleteMany({ where: { eventId: { startsWith: 'evt_test_' } } });
    await prisma.$disconnect();
  });

  it('lists subscription plans and returns free status initially', async () => {
    const plansRes = await request(app).get('/api/v1/subscriptions/plans');
    assert.equal(plansRes.status, 200);
    assert.equal(plansRes.body.data.length, 6);
    assert.ok(plansRes.body.data.some((p: { code: string }) => p.code === 'TRIAL_7D'));
    assert.ok(plansRes.body.data.some((p: { code: string }) => p.code === 'STARTER_30D'));
    assert.ok(plansRes.body.data.some((p: { code: string }) => p.code === 'UNLIMITED_MONTHLY'));

    const statusRes = await request(app)
      .get('/api/v1/subscriptions/status')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.isPremium, false);
  });

  it('verifies Razorpay payment signature (and rejects invalid signature)', async () => {
    // Reject invalid signature
    const badRes = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        planCode: 'MONTHLY',
        razorpayOrderId: 'order_test_1',
        razorpayPaymentId: 'pay_test_1',
        razorpaySignature: 'invalid_sig',
      });
    assert.equal(badRes.status, 400);

    // Valid signature when RAZORPAY_KEY_SECRET is set
    const origSecret = env.RAZORPAY_KEY_SECRET;
    env.RAZORPAY_KEY_SECRET = 'test_rzp_secret_123';
    try {
      const orderId = `order_${Date.now()}`;
      const paymentId = `pay_${Date.now()}`;
      const sig = crypto
        .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      const okRes = await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${token}`)
        .send({
          planCode: 'MONTHLY',
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: sig,
        });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.body.data.status, 'ACTIVE');

      const statusRes = await request(app)
        .get('/api/v1/subscriptions/status')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(statusRes.body.data.isPremium, true);
    } finally {
      env.RAZORPAY_KEY_SECRET = origSecret;
    }
  });

  it('verifies Razorpay webhook signature and enforces idempotency', async () => {
    const origWebhookSecret = env.RAZORPAY_WEBHOOK_SECRET;
    env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret_123';
    try {
      const eventId = `evt_test_${Date.now()}`;
      const bodyObj = {
        id: eventId,
        event: 'payment.captured',
        payload: {
          payment: {
            entity: {
              id: 'pay_wh_1',
              order_id: 'order_wh_1',
              notes: { userId, planCode: 'YEARLY' },
            },
          },
        },
      };
      const rawBody = JSON.stringify(bodyObj);
      const sig = crypto
        .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

      const first = await request(app)
        .post('/api/v1/webhooks/razorpay')
        .set('x-razorpay-signature', sig)
        .set('Content-Type', 'application/json')
        .send(rawBody);
      assert.equal(first.status, 200);
      assert.equal(first.body.data.status, 'processed');

      const duplicate = await request(app)
        .post('/api/v1/webhooks/razorpay')
        .set('x-razorpay-signature', sig)
        .set('Content-Type', 'application/json')
        .send(rawBody);
      assert.equal(duplicate.status, 200);
      assert.equal(duplicate.body.data.status, 'duplicate_ignored');
    } finally {
      env.RAZORPAY_WEBHOOK_SECRET = origWebhookSecret;
    }
  });

  it('verifies Google Play Billing purchase token', async () => {
    const res = await request(app)
      .post('/api/v1/payments/google-play/verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        planCode: 'QUARTERLY',
        packageName: 'com.bhaktiapp.companion',
        productId: 'bhakti_quarterly_249',
        purchaseToken: 'gp_token_valid_1234567890',
      });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.provider, 'GOOGLE_PLAY');
  });

  it('permanently deletes user account and blocks subsequent login', async () => {
    const delRes = await request(app)
      .delete('/api/v1/auth/account')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: testEmail,
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 401);
  });
});
