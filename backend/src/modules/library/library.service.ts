import { AccessType, DocumentStatus, Prisma, RoleName, SubscriptionStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { createSignedViewToken } from '../../services/storage/storage.service';
import { ForbiddenError, NotFoundError } from '../../utils/errors';

function serializeDocument<
  T extends {
    id: string;
    title: string;
    description: string | null;
    language: string;
    thumbnailKey: string | null;
    fileSize: number;
    pageCount: number | null;
    accessType: AccessType;
    isFeatured: boolean;
    displayOrder: number;
    viewCount: number;
    publishedAt: Date | null;
    category: { id: string; name: string; slug: string };
  },
>(doc: T) {
  return {
    id: doc.id,
    title: doc.title,
    description: doc.description,
    language: doc.language,
    thumbnailUrl: doc.thumbnailKey
      ? `/api/v1/storage/signed/${createSignedViewToken(doc.thumbnailKey, 900)}`
      : null,
    fileSize: doc.fileSize,
    pageCount: doc.pageCount,
    accessType: doc.accessType,
    isFeatured: doc.isFeatured,
    displayOrder: doc.displayOrder,
    viewCount: doc.viewCount,
    publishedAt: doc.publishedAt,
    category: doc.category,
  };
}

export async function listPublicCategories() {
  return prisma.devotionalCategory.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      iconName: true,
      displayOrder: true,
    },
  });
}

export async function listPublishedDocuments(filters: {
  categoryId?: string;
  categorySlug?: string;
  language?: string;
  accessType?: AccessType;
  q?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 20));
  const skip = (page - 1) * limit;

  const where: Prisma.DevotionalDocumentWhereInput = {
    status: DocumentStatus.PUBLISHED,
    deletedAt: null,
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.categorySlug ? { category: { slug: filters.categorySlug } } : {}),
    ...(filters.language ? { language: { equals: filters.language, mode: 'insensitive' } } : {}),
    ...(filters.accessType ? { accessType: filters.accessType } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: 'insensitive' } },
            { description: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.devotionalDocument.findMany({
      where,
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ displayOrder: 'asc' }, { publishedAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.devotionalDocument.count({ where }),
  ]);

  return {
    items: items.map(serializeDocument),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function listFeaturedDocuments() {
  const [featured, recent, popular] = await Promise.all([
    prisma.devotionalDocument.findMany({
      where: { status: DocumentStatus.PUBLISHED, deletedAt: null, isFeatured: true },
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ displayOrder: 'asc' }, { publishedAt: 'desc' }],
      take: 10,
    }),
    prisma.devotionalDocument.findMany({
      where: { status: DocumentStatus.PUBLISHED, deletedAt: null },
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: { publishedAt: 'desc' },
      take: 10,
    }),
    prisma.devotionalDocument.findMany({
      where: { status: DocumentStatus.PUBLISHED, deletedAt: null },
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: { viewCount: 'desc' },
      take: 10,
    }),
  ]);

  return {
    featured: featured.map(serializeDocument),
    recent: recent.map(serializeDocument),
    popular: popular.map(serializeDocument),
  };
}

export async function getPublishedDocumentById(id: string) {
  const doc = await prisma.devotionalDocument.findFirst({
    where: { id, status: DocumentStatus.PUBLISHED, deletedAt: null },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  if (!doc) {
    throw new NotFoundError('Document not found');
  }

  return serializeDocument(doc);
}

export async function getDocumentViewUrl(
  documentId: string,
  user?: { sub: string; roles: RoleName[] },
) {
  const doc = await prisma.devotionalDocument.findFirst({
    where: { id: documentId, status: DocumentStatus.PUBLISHED, deletedAt: null },
  });

  if (!doc) {
    throw new NotFoundError('Document not found');
  }

  if (doc.accessType === AccessType.PREMIUM) {
    if (!user) {
      throw new ForbiddenError('Premium subscription required to access this document');
    }

    const isAdmin =
      user.roles.includes(RoleName.SUPER_ADMIN) || user.roles.includes(RoleName.CONTENT_ADMIN);

    if (!isAdmin) {
      const activeSub = await prisma.subscription.findFirst({
        where: {
          userId: user.sub,
          status: SubscriptionStatus.ACTIVE,
          OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }],
        },
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
      });
      if (!activeSub) {
        throw new ForbiddenError('Premium subscription required to access this document');
      }
      if (activeSub.plan.maxPremiumPdfs > 0) {
        const alreadyViewed = await prisma.documentView.findFirst({
          where: { userId: user.sub, documentId: doc.id },
          select: { id: true },
        });
        if (!alreadyViewed) {
          const distinctViewed = await prisma.documentView.findMany({
            where: {
              userId: user.sub,
              document: { accessType: AccessType.PREMIUM },
            },
            distinct: ['documentId'],
            select: { documentId: true },
          });
          if (distinctViewed.length >= activeSub.plan.maxPremiumPdfs) {
            throw new ForbiddenError(
              `Your ${activeSub.plan.name} plan allows up to ${activeSub.plan.maxPremiumPdfs} Premium PDFs. Upgrade to Monthly (₹99) for unlimited Premium Granths.`,
            );
          }
        }
      }
    }
  }

  await prisma.$transaction([
    prisma.devotionalDocument.update({
      where: { id: doc.id },
      data: { viewCount: { increment: 1 } },
    }),
    prisma.documentView.create({
      data: {
        documentId: doc.id,
        userId: user?.sub ?? null,
      },
    }),
  ]);

  const token = createSignedViewToken(doc.pdfKey);
  return {
    viewUrl: `/api/v1/storage/signed/${token}`,
    expiresInSeconds: 300,
  };
}
