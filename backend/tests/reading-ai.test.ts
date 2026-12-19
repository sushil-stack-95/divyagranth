import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';

const app = createApp();
const testEmail = `reader_ai_${Date.now()}@bhaktiapp.local`;
let token = '';
const bookId = '00000000-0000-0000-0000-000000000001';

describe('Reading & AI API (Phase 3 & 4)', () => {
  before(async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      email: testEmail,
      password: 'ReaderPassword123!',
      fullName: 'Phase 3 & 4 Tester',
    });
    assert.equal(res.status, 201);
    token = res.body.data.accessToken;
  });

  after(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  it('creates, lists, and deletes bookmarks, highlights, and notes', async () => {
    const bm = await request(app)
      .post('/api/v1/reading/bookmarks')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookType: 'admin', bookId, pageNumber: 4, label: 'Chapter 2' });
    assert.equal(bm.status, 201);

    const hl = await request(app)
      .post('/api/v1/reading/highlights')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookType: 'admin', bookId, pageNumber: 4, selectedText: 'Karmanye vadhikaraste' });
    assert.equal(hl.status, 201);

    const note = await request(app)
      .post('/api/v1/reading/notes')
      .set('Authorization', `Bearer ${token}`)
      .send({ bookType: 'admin', bookId, pageNumber: 4, content: 'Focus on action, not fruit.' });
    assert.equal(note.status, 201);

    const bmList = await request(app)
      .get(`/api/v1/reading/bookmarks?bookId=${bookId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(bmList.status, 200);
    assert.equal(bmList.body.data.length, 1);

    const delBm = await request(app)
      .delete(`/api/v1/reading/bookmarks/${bm.body.data.id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delBm.status, 200);
  });

  it('records reading sessions and personal books progress', async () => {
    const pb = await request(app)
      .post('/api/v1/reading/personal-books')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'My Personal Gita.pdf', totalPages: 120, currentPage: 1 });
    assert.equal(pb.status, 201);

    const upd = await request(app)
      .patch(`/api/v1/reading/personal-books/${pb.body.data.id}/progress`)
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPage: 12 });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.data.currentPage, 12);

    const now = new Date();
    const earlier = new Date(now.getTime() - 180000);
    const sess = await request(app)
      .post('/api/v1/reading/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        bookType: 'personal',
        bookId: pb.body.data.id,
        durationSeconds: 180,
        pagesRead: 5,
        startedAt: earlier.toISOString(),
        endedAt: now.toISOString(),
      });
    assert.equal(sess.status, 201);
  });

  it('checks AI credits and handles explain request with credit accounting', async () => {
    const creditsBefore = await request(app)
      .get('/api/v1/ai/credits')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(creditsBefore.status, 200);
    assert.equal(creditsBefore.body.data.explanationCredits, 5);

    const explainRes = await request(app)
      .post('/api/v1/ai/explain')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन', language: 'hi' });

    const creditsAfter = await request(app)
      .get('/api/v1/ai/credits')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(creditsAfter.status, 200);

    if (explainRes.status === 200) {
      assert.ok(explainRes.body.data.output.length > 10);
      assert.equal(creditsAfter.body.data.explanationCredits, 4);
    } else {
      assert.equal(explainRes.status, 503);
      assert.equal(creditsAfter.body.data.explanationCredits, 5);
    }
  });
});
