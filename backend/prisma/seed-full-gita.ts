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
  chapter_number: number;
  verse_number: number;
  text: string;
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

function buildFullGitaHtml(chapters: GitaChapter[], verses: GitaVerse[]) {
  const versesByChapter = new Map<number, GitaVerse[]>();
  for (const v of verses) {
    const list = versesByChapter.get(v.chapter_number) ?? [];
    list.push(v);
    versesByChapter.set(v.chapter_number, list);
  }

  // Paginate cleanly: ~9 verses per page so every shloka fits comfortably with zero clipping
  const VERSES_PER_PAGE = 9;
  const pageBlocks: Array<{
    isFirstPage: boolean;
    chapterHeader?: { num: number; name: string; meaning: string; count: number };
    verses: GitaVerse[];
    isLastPage?: boolean;
  }> = [];

  for (const ch of chapters.sort((a, b) => a.chapter_number - b.chapter_number)) {
    const chVerses = (versesByChapter.get(ch.chapter_number) ?? []).sort(
      (a, b) => a.verse_number - b.verse_number,
    );
    for (let i = 0; i < chVerses.length; i += VERSES_PER_PAGE) {
      pageBlocks.push({
        isFirstPage: pageBlocks.length === 0,
        chapterHeader:
          i === 0
            ? {
                num: ch.chapter_number,
                name: ch.name,
                meaning: ch.name_meaning,
                count: ch.verses_count,
              }
            : undefined,
        verses: chVerses.slice(i, i + VERSES_PER_PAGE),
      });
    }
  }

  if (pageBlocks.length > 0) {
    pageBlocks[pageBlocks.length - 1].isLastPage = true;
  }

  const totalPages = pageBlocks.length;
  const pagesHtml = pageBlocks
    .map((block, idx) => {
      const pageNum = idx + 1;
      const versesHtml = block.verses
        .map((v) => {
          const cleanLines = v.text
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          return `
            <div class="shloka">
              ${cleanLines.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}
            </div>`;
        })
        .join('');

      return `
      <section class="page">
        <div class="page-inner">
          ${
            block.isFirstPage
              ? `
            <div class="top-rule"></div>
            <div class="invocation">॥ श्री कृष्णाय परमात्मने नमः ॥</div>
            <h1 class="book-title">श्रीमद्भगवद्गीता (सम्पूर्ण १८ अध्याय)</h1>
            <div class="book-subtitle">मूल संस्कृत पाठ • ७००+ श्लोक • बिना किसी परिवर्तन के मूल ग्रंथ</div>
            <div class="top-rule"></div>
          `
              : ''
          }
          ${
            block.chapterHeader
              ? `
            <div class="chapter-box">
              <div class="chapter-title">॥ अध्याय ${block.chapterHeader.num}: ${escapeHtml(block.chapterHeader.name)} ॥</div>
              <div class="chapter-meta">${escapeHtml(block.chapterHeader.meaning)} • कुल श्लोक: ${block.chapterHeader.count}</div>
            </div>
          `
              : ''
          }
          <div class="verses">${versesHtml}</div>
          ${
            block.isLastPage
              ? `<div class="end-banner">॥ ॐ तत्सदिति श्रीमद्भगवद्गीतासूपनिषत्सु ब्रह्मविद्यायां योगशास्त्रे श्रीकृष्णार्जुनसंवादे सम्पूर्णम् ॥</div>`
              : ''
          }
        </div>
        <footer class="page-footer">
          <span>भक्ति पुस्तकालय — श्रीमद्भगवद्गीता (सम्पूर्ण मूल पाठ)</span>
          <span>Page ${pageNum} of ${totalPages}</span>
        </footer>
      </section>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="sa">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; padding: 0; background: #FFF9EF; font-family: 'Noto Sans Devanagari', 'Inter', sans-serif; color: #30251F; }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 14mm 18mm 12mm 18mm;
      background: #FFF9EF;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
    }
    .page:last-child { page-break-after: auto; }
    .page-inner { flex: 1; }
    .top-rule { border-top: 2.5px solid #722C32; border-bottom: 1px solid #C79A42; height: 5px; margin: 6px 0 10px 0; }
    .invocation { text-align: center; color: #722C32; font-weight: 700; font-size: 13px; margin-bottom: 4px; }
    .book-title { text-align: center; color: #5A1E24; font-size: 22px; font-weight: 700; margin: 4px 0; }
    .book-subtitle { text-align: center; color: #78695E; font-size: 11.5px; margin-bottom: 8px; }
    .chapter-box {
      background: #FDF2E2;
      border: 1.5px solid #C79A42;
      border-left: 5px solid #E58A24;
      border-radius: 4px;
      padding: 8px 14px;
      margin: 8px 0 12px 0;
      text-align: center;
    }
    .chapter-title { color: #722C32; font-weight: 700; font-size: 15px; }
    .chapter-meta { color: #78695E; font-size: 11px; margin-top: 2px; }
    .verses { text-align: center; font-size: 12.2px; line-height: 1.52; }
    .shloka { margin-bottom: 9px; }
    .end-banner {
      margin-top: 14px;
      padding: 10px 14px;
      border: 1.5px solid #722C32;
      border-left: 5px solid #722C32;
      background: #FAF0E1;
      text-align: center;
      color: #722C32;
      font-weight: 700;
      font-size: 12.5px;
    }
    .page-footer {
      border-top: 1px solid #C79A42;
      padding-top: 7px;
      display: flex;
      justify-content: space-between;
      font-size: 10.5px;
      color: #78695E;
    }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`;

  return { html, totalPages };
}

async function main() {
  const admin = await prisma.user.findUnique({ where: { email: 'admin@bhaktiapp.local' } });
  if (!admin) throw new Error('Admin user not found. Run prisma:seed first.');

  const category = await prisma.devotionalCategory.findUnique({ where: { slug: 'bhagavad-gita' } });
  if (!category) throw new Error('bhagavad-gita category not found.');

  console.log('Fetching original 18 chapters & 700+ shlokas...');
  const [chapters, verses] = await Promise.all([
    fetchJson<GitaChapter[]>('https://raw.githubusercontent.com/gita/gita/main/data/chapters.json'),
    fetchJson<GitaVerse[]>('https://raw.githubusercontent.com/gita/gita/main/data/verse.json'),
  ]);

  const { html, totalPages } = buildFullGitaHtml(chapters, verses);
  console.log(`Rendering ${totalPages}-page Bhagavad Gita PDF...`);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhakti-gita-'));
  const htmlPath = path.join(tmpDir, 'bhagavad-gita-full.html');
  const pdfPath = path.join(tmpDir, 'bhagavad-gita-full.pdf');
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
    { timeout: 60000 },
  );

  const pdfBuf = fs.readFileSync(pdfPath);
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const saved = await saveFile('pdf', 'bhagavad-gita-full.pdf', 'application/pdf', pdfBuf);
  await prisma.documentUpload.create({
    data: {
      userId: admin.id,
      storageKey: saved.storageKey,
      mimeType: saved.mimeType,
      fileSize: saved.sizeBytes,
      purpose: 'pdf',
    },
  });

  // Replace the short 1-page summary in bhagavad-gita category
  await prisma.devotionalDocument.updateMany({
    where: {
      categoryId: category.id,
      title: 'श्रीमद्भगवद्गीता — कर्मयोग एवं सांख्ययोग सार',
      deletedAt: null,
    },
    data: { deletedAt: new Date(), status: DocumentStatus.UNPUBLISHED },
  });

  const fullTitle = 'श्रीमद्भगवद्गीता — सम्पूर्ण १८ अध्याय (मूल संस्कृत पाठ)';
  const existing = await prisma.devotionalDocument.findFirst({
    where: { categoryId: category.id, title: fullTitle, deletedAt: null },
  });

  if (existing) {
    await prisma.devotionalDocument.update({
      where: { id: existing.id },
      data: {
        pdfKey: saved.storageKey,
        fileSize: saved.sizeBytes,
        pageCount: totalPages,
        status: DocumentStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
  } else {
    await prisma.devotionalDocument.create({
      data: {
        title: fullTitle,
        description:
          'सम्पूर्ण श्रीमद्भगवद्गीता (अध्याय १ से १८, सभी ७०० मूल संस्कृत श्लोक बिना किसी परिवर्तन के)।',
        categoryId: category.id,
        language: 'Sanskrit',
        pdfKey: saved.storageKey,
        fileSize: saved.sizeBytes,
        pageCount: totalPages,
        accessType: AccessType.FREE,
        status: DocumentStatus.PUBLISHED,
        isFeatured: true,
        displayOrder: 1,
        uploadedById: admin.id,
        publishedAt: new Date(),
      },
    });
  }

  console.log(`Published Full Bhagavad Gita: ${totalPages} pages, ${saved.sizeBytes} bytes`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
