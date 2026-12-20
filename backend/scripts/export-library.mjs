import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.devotionalCategory.findMany({
    orderBy: { displayOrder: 'asc' },
  });
  const documents = await prisma.devotionalDocument.findMany({
    where: { deletedAt: null, status: 'PUBLISHED' },
    include: { category: { select: { slug: true } } },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    categories: categories.map((c) => ({
      name: c.name,
      slug: c.slug,
      description: c.description,
      displayOrder: c.displayOrder,
      isActive: c.isActive,
    })),
    documents: documents.map((d) => ({
      categorySlug: d.category.slug,
      title: d.title,
      description: d.description,
      language: d.language,
      pdfKey: d.pdfKey,
      thumbnailKey: d.thumbnailKey,
      fileSize: d.fileSize,
      pageCount: d.pageCount,
      accessType: d.accessType,
      isFeatured: d.isFeatured,
      displayOrder: d.displayOrder,
    })),
  };

  const outPath = path.resolve('library-export.json');
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Exported ${categories.length} categories and ${documents.length} documents to ${outPath}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
