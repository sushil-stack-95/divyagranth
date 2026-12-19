import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();
const referrerEmail = `referrer_${Date.now()}@bhaktiapp.local`;
const refereeEmail = `referee_${Date.now()}@bhaktiapp.local`;

describe('Referral System (10 + 25 AI Credits)', () => {
  after(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [referrerEmail, refereeEmail] } },
    });
    await prisma.$disconnect();
  });

  it('awards +10 credits to referee and +25 credits to referrer on valid referral', async () => {
    const regReferrer = await request(app).post('/api/v1/auth/register').send({
      email: referrerEmail,
      password: 'Password123!',
      fullName: 'Referrer Devotee',
    });
    assert.equal(regReferrer.status, 201);
    const referralCode = regReferrer.body.data.user.referralCode;
    const referrerToken = regReferrer.body.data.accessToken;
    assert.ok(referralCode.startsWith('BHAKTI-'));

    const regReferee = await request(app).post('/api/v1/auth/register').send({
      email: refereeEmail,
      password: 'Password123!',
      fullName: 'Referee Devotee',
      referralCode,
    });
    assert.equal(regReferee.status, 201);
    const refereeToken = regReferee.body.data.accessToken;

    const refereeProfile = await request(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${refereeToken}`);
    assert.equal(refereeProfile.body.data.credits.explanationCredits, 15); // 5 base + 10 referral

    const referrerProfile = await request(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${referrerToken}`);
    assert.equal(referrerProfile.body.data.credits.explanationCredits, 30); // 5 base + 25 referral

    const summaryRes = await request(app)
      .get('/api/v1/auth/referrals')
      .set('Authorization', `Bearer ${referrerToken}`);
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.data.totalReferrals, 1);
    assert.equal(summaryRes.body.data.totalCreditsEarned, 25);
  });

  it('rejects registration with an invalid referral code', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: `bad_ref_${Date.now()}@bhaktiapp.local`,
      password: 'Password123!',
      fullName: 'Invalid Ref',
      referralCode: 'BHAKTI-NOPE99',
    });
    assert.equal(res.status, 400);
  });
});
