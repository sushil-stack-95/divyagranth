import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DocumentStatus, PrismaClient } from '@prisma/client';
import { saveFile } from '../src/services/storage/storage.service';
import { BOOKS_PART_1, ThemedBook } from './data/books-part1';
import { BOOKS_PART_2 } from './data/books-part2';

const prisma = new PrismaClient();

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBookHtml(book: ThemedBook): string {
  const total = book.pages.length;
  const pagesHtml = book.pages
    .map((p, idx) => {
      const pageNum = idx + 1;
      return `
      <section class="page">
        <div class="page-inner">
          ${
            idx === 0
              ? `
            <div class="top-rule"></div>
            <div class="invocation">${escapeHtml(book.invocation)}</div>
            <h1 class="book-title">${escapeHtml(book.title)}</h1>
            <div class="book-subtitle">${escapeHtml(book.subtitle)}</div>
            <div class="top-rule"></div>
          `
              : ''
          }
          ${
            p.sectionTitle
              ? `
            <div class="section-heading">${escapeHtml(p.sectionTitle)}</div>
            <div class="section-rule"></div>
          `
              : ''
          }
          ${
            p.calloutLines && p.calloutLines.length > 0
              ? `
            <div class="callout-box">
              ${p.calloutTitle ? `<div class="callout-title">${escapeHtml(p.calloutTitle)}</div>` : ''}
              ${p.calloutLines.map((l) => `<div class="callout-line">${escapeHtml(l)}</div>`).join('')}
            </div>
          `
              : ''
          }
          <div class="verses">
            ${p.verses
              .map((v) =>
                v === ''
                  ? '<div class="verse-gap"></div>'
                  : `<div class="verse-line">${escapeHtml(v)}</div>`,
              )
              .join('')}
          </div>
          ${p.endNote ? `<div class="end-banner">${escapeHtml(p.endNote)}</div>` : ''}
        </div>
        <footer class="page-footer">
          <span>भक्ति पुस्तकालय — ${escapeHtml(book.title)}</span>
          <span>Page ${pageNum} of ${total}</span>
        </footer>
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
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; padding: 0; background: #FFF9EF; font-family: 'Noto Sans Devanagari', 'Inter', sans-serif; color: #30251F; }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 16mm 18mm 14mm 18mm;
      background: #FFF9EF;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
    }
    .page:last-child { page-break-after: auto; }
    .page-inner { flex: 1; }
    .top-rule { border-top: 2.5px solid #722C32; border-bottom: 1px solid #C79A42; height: 5px; margin: 8px 0 12px 0; }
    .invocation { text-align: center; color: #722C32; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
    .book-title { text-align: center; color: #5A1E24; font-size: 22px; font-weight: 700; margin: 4px 0; }
    .book-subtitle { text-align: center; color: #78695E; font-size: 12px; margin-bottom: 10px; }
    .section-heading { text-align: center; color: #722C32; font-size: 16.5px; font-weight: 700; margin-top: 10px; }
    .section-rule { border-bottom: 1.5px solid #C79A42; margin: 6px 0 14px 0; }
    .callout-box {
      background: #FDF2E2;
      border: 1.5px solid #C79A42;
      border-left: 5px solid #E58A24;
      border-radius: 4px;
      padding: 12px 16px;
      margin: 12px 0 16px 0;
      text-align: center;
    }
    .callout-title { color: #722C32; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
    .callout-line { color: #5A1E24; font-weight: 700; font-size: 13.5px; line-height: 1.65; }
    .verses { text-align: center; font-size: 13.5px; line-height: 1.8; }
    .verse-gap { height: 10px; }
    .end-banner {
      margin-top: 18px;
      padding: 10px 14px;
      border: 1.5px solid #722C32;
      border-left: 5px solid #722C32;
      background: #FAF0E1;
      text-align: center;
      color: #722C32;
      font-weight: 700;
      font-size: 13.5px;
    }
    .page-footer {
      border-top: 1px solid #C79A42;
      padding-top: 8px;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #78695E;
    }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`;
}

function renderHtmlToPdfBuffer(html: string, slug: string): Buffer {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhakti-50-'));
  const htmlPath = path.join(tmpDir, `${slug}.html`);
  const pdfPath = path.join(tmpDir, `${slug}.pdf`);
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
    { timeout: 30000 },
  );

  const buf = fs.readFileSync(pdfPath);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  return buf;
}

async function main() {
  const admin = await prisma.user.findFirst({
    where: { email: 'admin@bhaktiapp.local' },
  });
  if (!admin) {
    throw new Error('Admin user not found. Run prisma/seed.ts first.');
  }

  const allBooks: ThemedBook[] = [...BOOKS_PART_1, ...BOOKS_PART_2];
  let createdCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < allBooks.length; i++) {
    const book = allBooks[i];
    const category = await prisma.devotionalCategory.findUnique({
      where: { slug: book.categorySlug },
    });
    if (!category) {
      console.warn(`Category missing for slug=${book.categorySlug}, skipping ${book.title}`);
      continue;
    }

    const existing = await prisma.devotionalDocument.findFirst({
      where: { categoryId: category.id, title: book.title, deletedAt: null },
    });
    if (existing) {
      skippedCount++;
      continue;
    }

    const html = buildBookHtml(book);
    const pdfBuf = renderHtmlToPdfBuffer(html, `book-${i + 1}`);
    const saved = await saveFile('pdf', `${book.categorySlug}-${i + 1}.pdf`, 'application/pdf', pdfBuf);

    await prisma.devotionalDocument.create({
      data: {
        categoryId: category.id,
        title: book.title,
        description: book.description,
        language: book.language,
        pdfKey: saved.storageKey,
        fileSize: saved.size,
        pageCount: book.pages.length,
        accessType: book.accessType,
        status: DocumentStatus.PUBLISHED,
        isFeatured: book.isFeatured,
        displayOrder: 10 + i,
        uploadedById: admin.id,
        publishedAt: new Date(),
      },
    });
    createdCount++;
    console.log(`[${createdCount}/${allBooks.length}] Seeded: ${book.title}`);
  }

  const totalDocs = await prisma.devotionalDocument.count({ where: { deletedAt: null, status: 'PUBLISHED' } });
  console.log(`Done! Created=${createdCount}, Skipped=${skippedCount}, Total Published Library PDFs=${totalDocs}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
