import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const inPath = path.resolve('library-export.json');
  if (!fs.existsSync(inPath)) {
    throw new Error(`Missing ${inPath}. Run export-library.mjs or copy library-export.json first.`);
  }

  const raw = JSON.parse(fs.readFileSync(inPath, 'utf8'));
  const admin = await prisma.user.findFirst({
    where: { email: 'admin@bhaktiapp.local' },
  });
  if (!admin) {
    throw new Error('admin@bhaktiapp.local user not found.');
  }

  const catMap = new Map();
  for (const c of raw.categories || []) {
    const cat = await prisma.devotionalCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, displayOrder: c.displayOrder, isActive: c.isActive },
      create: c,
    });
    catMap.set(cat.slug, cat.id);
  }

  let created = 0;
  let skipped = 0;
  for (const d of raw.documents || []) {
    const categoryId = catMap.get(d.categorySlug);
    if (!categoryId) continue;

    const existing = await prisma.devotionalDocument.findFirst({
      where: { categoryId, title: d.title, deletedAt: null },
    });
    if (existing) {
      skipped++;
      continue;
    }

    await prisma.devotionalDocument.create({
      data: {
        categoryId,
        title: d.title,
        description: d.description,
        language: d.language,
        pdfKey: d.pdfKey,
        thumbnailKey: d.thumbnailKey ?? null,
        fileSize: d.fileSize ?? 0,
        pageCount: d.pageCount ?? 1,
        accessType: d.accessType,
        status: 'PUBLISHED',
        isFeatured: Boolean(d.isFeatured),
        displayOrder: d.displayOrder ?? 0,
        uploadedById: admin.id,
        publishedAt: new Date(),
      },
    });
    created++;
  }

  console.log(`Library import complete: created=${created}, skipped=${skipped}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
