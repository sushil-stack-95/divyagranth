import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();
const testEmail = `tracker_audio_${Date.now()}@bhaktiapp.local`;
let token = '';

describe('Phase 6 (Learning Tracker) & Phase 7 (Audio & Daily Content)', () => {
  before(async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      email: testEmail,
      password: 'Password123!',
      fullName: 'Tracker Tester',
    });
    assert.equal(reg.status, 201);
    token = reg.body.data.accessToken;
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  it('updates daily goal, records reading/listening sessions, and returns streak + weekly/monthly summary', async () => {
    const goalRes = await request(app)
      .patch('/api/v1/tracker/goal')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetMinutes: 25 });
    assert.equal(goalRes.status, 200);
    assert.equal(goalRes.body.data.targetMinutes, 25);

    const now = new Date();
    const fiveMinAgo = new Date(now.getTime() - 300000);
    const readRes = await request(app)
      .post('/api/v1/reading/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        bookType: 'admin',
        bookId: '00000000-0000-0000-0000-000000000001',
        durationSeconds: 300,
        pagesRead: 4,
        startedAt: fiveMinAgo.toISOString(),
        endedAt: now.toISOString(),
      });
    assert.equal(readRes.status, 201);

    const listenRes = await request(app)
      .post('/api/v1/tracker/listening')
      .set('Authorization', `Bearer ${token}`)
      .send({
        bhajanId: '00000000-0000-0000-0000-000000000002',
        durationSeconds: 120,
        startedAt: fiveMinAgo.toISOString(),
        endedAt: now.toISOString(),
      });
    assert.equal(listenRes.status, 201);

    const summaryRes = await request(app)
      .get('/api/v1/tracker/summary')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.data.today.targetMinutes, 25);
    assert.ok(summaryRes.body.data.today.readingMinutes >= 5);
    assert.ok(summaryRes.body.data.today.listeningMinutes >= 2);
    assert.equal(summaryRes.body.data.streak.currentStreak, 1);
    assert.equal(summaryRes.body.data.weekly.length, 7);
    assert.ok(summaryRes.body.data.monthly.pagesRead >= 4);
  });

  it('returns daily content, audio tracks, signed stream URL, and toggles favorites', async () => {
    const homeRes = await request(app).get('/api/v1/content/home');
    assert.equal(homeRes.status, 200);
    assert.ok(homeRes.body.data.dailyShloka);

    const tracksRes = await request(app).get('/api/v1/audio/bhajans');
    assert.equal(tracksRes.status, 200);
    assert.ok(tracksRes.body.data.length > 0);
    const firstId = tracksRes.body.data[0].id;

    const streamRes = await request(app).get(`/api/v1/audio/tracks/${firstId}/stream-url`);
    assert.equal(streamRes.status, 200);
    assert.ok(streamRes.body.data.streamUrl.startsWith('/api/v1/storage/signed/'));

    const favRes = await request(app)
      .post(`/api/v1/audio/favorites/${firstId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(favRes.status, 200);
    assert.equal(favRes.body.data.favorited, true);
  });
});
