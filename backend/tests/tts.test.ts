import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Satsang Neural TTS API', () => {
  it('GET /api/v1/tts/voices lists available voice presets', async () => {
    const res = await request(app).get('/api/v1/tts/voices');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.some((v: { id: string }) => v.id === 'satsang_male'));
    assert.ok(res.body.data.some((v: { id: string }) => v.id === 'satsang_female'));
  });

  it('POST /api/v1/tts/speak synthesizes Devanagari MP3 audio', async () => {
    const res = await request(app)
      .post('/api/v1/tts/speak')
      .send({
        text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
        preset: 'satsang_male',
      });
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'audio/mpeg');
    assert.ok(res.body.length > 1000);
  });
});
