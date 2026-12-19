import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AccessType, DocumentStatus, PrismaClient } from '@prisma/client';
import { saveFile } from '../src/services/storage/storage.service';

const prisma = new PrismaClient();

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

interface GitaChapter {
  chapter_number: number;
  name: string;
  name_meaning: string;
  verses_count: number;
}

interface GitaVerse {
  id: number;
  chapter_number: number;
  verse_number: number;
  text: string;
}

interface GitaTranslation {
  author_id: number;
  lang: string;
  verse_id: number;
  description: string;
}

interface GitaCommentary {
  author_id: number;
  lang: string;
  verse_id: number;
  description: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url} (${res.status})`);
  return (await res.json()) as T;
}

function buildHindiGitaWithExplanationHtml(
  chapters: GitaChapter[],
  verses: GitaVerse[],
  hindiMap: Map<number, string>,
  explainMap: Map<number, string>,
) {
  const versesByChapter = new Map<number, GitaVerse[]>();
  for (const v of verses) {
    const list = versesByChapter.get(v.chapter_number) ?? [];
    list.push(v);
    versesByChapter.set(v.chapter_number, list);
  }

  const chaptersHtml = chapters
    .sort((a, b) => a.chapter_number - b.chapter_number)
    .map((ch) => {
      const chVerses = (versesByChapter.get(ch.chapter_number) ?? []).sort(
        (a, b) => a.verse_number - b.verse_number,
      );

      const versesHtml = chVerses
        .map((v) => {
          const cleanLines = v.text
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          const hindiMeaning = (hindiMap.get(v.id) ?? '').replace(/\s+/g, ' ').trim();
          const explanation = (explainMap.get(v.id) ?? '').replace(/\s+/g, ' ').trim();

          return `
            <article class="shloka-card">
              <div class="shloka-badge">अध्याय ${ch.chapter_number} • श्लोक ${v.verse_number}</div>
              <div class="sanskrit">
                ${cleanLines.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}
              </div>
              ${
                hindiMeaning
                  ? `<div class="hindi-arth"><strong>हिन्दी अर्थ:</strong> ${escapeHtml(hindiMeaning)}</div>`
                  : ''
              }
              ${
                explanation
                  ? `<div class="hindi-explain"><strong>सरल व्याख्या एवं भावार्थ:</strong> ${escapeHtml(explanation)}</div>`
                  : ''
              }
            </article>`;
        })
        .join('\n');

      return `
        <section class="chapter-section">
          <div class="chapter-box">
            <div class="chapter-title">॥ अध्याय ${ch.chapter_number}: ${escapeHtml(ch.name)} ॥</div>
            <div class="chapter-meta">${escapeHtml(ch.name_meaning)} • कुल श्लोक: ${ch.verses_count}</div>
          </div>
          ${versesHtml}
        </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4;
      margin: 14mm 16mm;
      background: #FFF9EF;
    }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body {
      margin: 0;
      padding: 0;
      background: #FFF9EF;
      font-family: 'Noto Sans Devanagari', 'Inter', sans-serif;
      color: #30251F;
    }
    .top-rule { border-top: 2.5px solid #722C32; border-bottom: 1px solid #C79A42; height: 5px; margin: 6px 0 10px 0; }
    .invocation { text-align: center; color: #722C32; font-weight: 700; font-size: 13px; margin-bottom: 4px; }
    .book-title { text-align: center; color: #5A1E24; font-size: 21px; font-weight: 700; margin: 4px 0; }
    .book-subtitle { text-align: center; color: #78695E; font-size: 11.5px; margin-bottom: 10px; }
    .chapter-section { page-break-before: always; }
    .chapter-section:first-of-type { page-break-before: auto; }
    .chapter-box {
      background: #FDF2E2;
      border: 1.5px solid #C79A42;
      border-left: 5px solid #E58A24;
      border-radius: 4px;
      padding: 9px 14px;
      margin: 8px 0 14px 0;
      text-align: center;
      break-inside: avoid;
    }
    .chapter-title { color: #722C32; font-weight: 700; font-size: 15.5px; }
    .chapter-meta { color: #78695E; font-size: 11px; margin-top: 2px; }
    .shloka-card {
      break-inside: avoid;
      background: #FFFDF8;
      border: 1px solid #EADCC8;
      border-left: 4px solid #C79A42;
      border-radius: 6px;
      padding: 10px 14px;
      margin-bottom: 11px;
    }
    .shloka-badge {
      font-size: 10px;
      font-weight: 700;
      color: #E58A24;
      margin-bottom: 4px;
    }
    .sanskrit {
      text-align: center;
      color: #5A1E24;
      font-weight: 700;
      font-size: 12.5px;
      line-height: 1.55;
      margin-bottom: 6px;
    }
    .hindi-arth {
      color: #30251F;
      font-size: 11.2px;
      line-height: 1.55;
      margin-bottom: 5px;
      padding-top: 5px;
      border-top: 1px dashed rgba(199, 154, 66, 0.4);
    }
    .hindi-explain {
      color: #4A3B32;
      font-size: 10.8px;
      line-height: 1.55;
      background: #FDF7EC;
      padding: 7px 10px;
      border-radius: 4px;
    }
    .end-banner {
      margin-top: 16px;
      padding: 10px 14px;
      border: 1.5px solid #722C32;
      border-left: 5px solid #722C32;
      background: #FAF0E1;
      text-align: center;
      color: #722C32;
      font-weight: 700;
      font-size: 12.5px;
    }
  </style>
</head>
<body>
  <div class="top-rule"></div>
  <div class="invocation">॥ श्री कृष्णाय परमात्मने नमः ॥</div>
  <h1 class="book-title">श्रीमद्भगवद्गीता (हिन्दी अर्थ एवं सरल व्याख्या सहित)</h1>
  <div class="book-subtitle">सम्पूर्ण १८ अध्याय • ७००+ मूल संस्कृत श्लोक, हिन्दी अर्थ एवं प्रत्येक श्लोक की सरल व्याख्या</div>
  <div class="top-rule"></div>
  ${chaptersHtml}
  <div class="end-banner">॥ ॐ तत्सदिति श्रीमद्भगवद्गीतासूपनिषत्सु ब्रह्मविद्यायां योगशास्त्रे श्रीकृष्णार्जुनसंवादे सम्पूर्णम् ॥</div>
</body>
</html>`;
}

async function main() {
  const admin = await prisma.user.findUnique({ where: { email: 'admin@bhaktiapp.local' } });
  if (!admin) throw new Error('Admin user not found.');

  const category = await prisma.devotionalCategory.findUnique({ where: { slug: 'bhagavad-gita' } });
  if (!category) throw new Error('bhagavad-gita category not found.');

  console.log('Fetching chapters, verses, Hindi translations, and Hindi explanations...');
  const [chapters, verses, translations, commentaries] = await Promise.all([
    fetchJson<GitaChapter[]>('https://raw.githubusercontent.com/gita/gita/main/data/chapters.json'),
    fetchJson<GitaVerse[]>('https://raw.githubusercontent.com/gita/gita/main/data/verse.json'),
    fetchJson<GitaTranslation[]>('https://raw.githubusercontent.com/gita/gita/main/data/translation.json'),
    fetchJson<GitaCommentary[]>('https://raw.githubusercontent.com/gita/gita/main/data/commentary.json'),
  ]);

  const hindiMap = new Map<number, string>();
  for (const t of translations) {
    if (t.lang === 'hindi' && (t.author_id === 17 || !hindiMap.has(t.verse_id))) {
      hindiMap.set(t.verse_id, t.description);
    }
  }

  const explainMap = new Map<number, string>();
  // Prefer Swami Chinmayananda (author_id 2) concise Hindi explanation
  for (const c of commentaries) {
    if (c.lang === 'hindi' && (c.author_id === 2 || !explainMap.has(c.verse_id))) {
      explainMap.set(c.verse_id, c.description);
    }
  }

  const html = buildHindiGitaWithExplanationHtml(chapters, verses, hindiMap, explainMap);
  console.log('Rendering complete Hindi Bhagavad Gita (with explanations) PDF...');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhakti-gita-hi-exp-'));
  const htmlPath = path.join(tmpDir, 'bhagavad-gita-hindi-explain.html');
  const pdfPath = path.join(tmpDir, 'bhagavad-gita-hindi-explain.pdf');
  fs.writeFileSync(htmlPath, html, 'utf8');

  execFileSync(
    CHROME_PATH,
    [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${pdfPath}`,
      `file:///${htmlPath.replace(/\\/g, '/')}`,
    ],
    { timeout: 120000 },
  );

  const pdfBuf = fs.readFileSync(pdfPath);
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const saved = await saveFile('pdf', 'bhagavad-gita-hindi-explain.pdf', 'application/pdf', pdfBuf);
  await prisma.documentUpload.create({
    data: {
      userId: admin.id,
      storageKey: saved.storageKey,
      mimeType: saved.mimeType,
      fileSize: saved.sizeBytes,
      purpose: 'pdf',
    },
  });

  const fullTitle = 'श्रीमद्भगवद्गीता — सम्पूर्ण १८ अध्याय (मूल श्लोक एवं हिन्दी अर्थ)';
  const existing = await prisma.devotionalDocument.findFirst({
    where: { categoryId: category.id, title: fullTitle, deletedAt: null },
  });

  const updatedTitle = 'श्रीमद्भगवद्गीता — सम्पूर्ण १८ अध्याय (हिन्दी अर्थ एवं व्याख्या सहित)';
  if (existing) {
    await prisma.devotionalDocument.update({
      where: { id: existing.id },
      data: {
        title: updatedTitle,
        description:
          'सम्पूर्ण श्रीमद्भगवद्गीता (अध्याय १ से १८, सभी ७००+ मूल संस्कृत श्लोक, हिन्दी अर्थ एवं प्रत्येक श्लोक की सरल व्याख्या सहित)।',
        pdfKey: saved.storageKey,
        fileSize: saved.sizeBytes,
        status: DocumentStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
  } else {
    await prisma.devotionalDocument.create({
      data: {
        title: updatedTitle,
        description:
          'सम्पूर्ण श्रीमद्भगवद्गीता (अध्याय १ से १८, सभी ७००+ मूल संस्कृत श्लोक, हिन्दी अर्थ एवं प्रत्येक श्लोक की सरल व्याख्या सहित)।',
        categoryId: category.id,
        language: 'Hindi',
        pdfKey: saved.storageKey,
        fileSize: saved.sizeBytes,
        accessType: AccessType.FREE,
        status: DocumentStatus.PUBLISHED,
        isFeatured: true,
        displayOrder: 2,
        uploadedById: admin.id,
        publishedAt: new Date(),
      },
    });
  }

  console.log(`Published Hindi Bhagavad Gita with explanations: ${saved.sizeBytes} bytes`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
