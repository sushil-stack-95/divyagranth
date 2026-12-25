import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Astrology & Jyotish API', () => {
  it('GET /api/v1/astrology/rashifal returns 12 rashis', async () => {
    const res = await request(app).get('/api/v1/astrology/rashifal');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.items.length, 12);
  });

  it('GET /api/v1/astrology/rashifal/:sign returns Today and 7-day detailed rashifal', async () => {
    const res = await request(app).get('/api/v1/astrology/rashifal/aries?lang=hi');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.rashiEn, 'Aries');
    assert.ok(res.body.data.today.overview);
    assert.equal(res.body.data.weekly.days.length, 7);
  });

  it('POST /api/v1/astrology/birth-chart computes deterministic Vedic chart', async () => {
    const res = await request(app)
      .post('/api/v1/astrology/birth-chart')
      .send({ name: 'Sushil', dob: '1995-07-05', tob: '10:30', place: 'New Delhi' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.lagna.available, true);
    assert.equal(res.body.data.planets.length, 9);
    assert.ok(res.body.data.doshas);
    assert.ok(res.body.data.rashi.en);
    assert.ok(res.body.data.nakshatra);
    assert.ok(res.body.data.currentMahadasha);
  });

  it('POST /api/v1/astrology/birth-chart falls back to Chandra Lagna when timeUnknown is true', async () => {
    const res = await request(app)
      .post('/api/v1/astrology/birth-chart')
      .send({ name: 'Sushil', dob: '1995-07-05', timeUnknown: true, place: 'Mumbai' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.lagna.available, false);
    assert.equal(res.body.data.lagna.rashiEn, res.body.data.rashi.en);
  });

  it('POST /api/v1/astrology/palm-reading requires authentication', async () => {
    const res = await request(app)
      .post('/api/v1/astrology/palm-reading')
      .send({ imageDataUrl: 'data:image/jpeg;base64,' + 'A'.repeat(60), hand: 'right', language: 'hi' });
    assert.equal(res.status, 401);
  });
});
