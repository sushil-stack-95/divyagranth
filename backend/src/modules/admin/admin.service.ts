import { DocumentStatus, PaymentProviderType, Prisma, SubscriptionStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import {
  createSignedViewToken,
  saveFile,
  UploadPurpose,
} from '../../services/storage/storage.service';
import { BadRequestError, NotFoundError } from '../../utils/errors';
import {
  CreateCategoryInput,
  CreateDocumentInput,
  UpdateCategoryInput,
  UpdateDocumentInput,
} from './admin.schema';

async function logAdminAction(
  adminId: string,
  action: string,
  entityType: string,
  entityId?: string,
  details?: Prisma.InputJsonValue,
) {
  await prisma.adminActivityLog.create({
    data: { adminId, action, entityType, entityId, details },
  });
}

export async function getDashboardStats() {
  const [
    totalUsers,
    activeSubscriptions,
    totalPublishedPdfs,
    totalViewsAgg,
    mostReadDocuments,
    aiRequestsCount,
    paymentAgg,
  ] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    prisma.devotionalDocument.count({ where: { status: DocumentStatus.PUBLISHED, deletedAt: null } }),
    prisma.devotionalDocument.aggregate({
      where: { deletedAt: null },
      _sum: { viewCount: true },
    }),
    prisma.devotionalDocument.findMany({
      where: { deletedAt: null },
      orderBy: { viewCount: 'desc' },
      take: 5,
      select: { id: true, title: true, viewCount: true, accessType: true, status: true },
    }),
    prisma.aIRequest.count(),
    prisma.paymentTransaction.aggregate({
      where: { status: 'CAPTURED' },
      _sum: { amountInr: true },
      _count: { id: true },
    }),
  ]);

  return {
    totalUsers,
    activeSubscriptions,
    totalPublishedPdfs,
    totalViews: totalViewsAgg._sum.viewCount ?? 0,
    mostReadDocuments,
    aiUsage: { totalRequests: aiRequestsCount },
    paymentSummary: {
      successfulTransactions: paymentAgg._count.id,
      totalRevenueInr: paymentAgg._sum.amountInr ?? 0,
    },
  };
}

export async function uploadAdminAsset(
  adminId: string,
  purpose: UploadPurpose,
  file: Express.Multer.File,
) {
  const saved = await saveFile(purpose, file.originalname, file.mimetype, file.buffer);
  await prisma.documentUpload.create({
    data: {
      userId: adminId,
      storageKey: saved.storageKey,
      mimeType: saved.mimeType,
      fileSize: saved.sizeBytes,
      purpose,
    },
  });
  return saved;
}

export async function createDocument(adminId: string, input: CreateDocumentInput) {
  const category = await prisma.devotionalCategory.findUnique({ where: { id: input.categoryId } });
  if (!category) {
    throw new BadRequestError('Invalid categoryId');
  }

  const doc = await prisma.devotionalDocument.create({
    data: {
      ...input,
      uploadedById: adminId,
      status: DocumentStatus.DRAFT,
    },
    include: { category: true },
  });

  await logAdminAction(adminId, 'CREATE_DOCUMENT', 'devotional_document', doc.id, {
    title: doc.title,
  });

  return doc;
}

export async function listAdminDocuments(filters: {
  status?: DocumentStatus;
  categoryId?: string;
  q?: string;
}) {
  const where: Prisma.DevotionalDocumentWhereInput = {
    deletedAt: null,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: 'insensitive' } },
            { description: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  return prisma.devotionalDocument.findMany({
    where,
    include: { category: true },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function updateDocument(adminId: string, id: string, input: UpdateDocumentInput) {
  const existing = await prisma.devotionalDocument.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Document not found');
  }

  const updated = await prisma.devotionalDocument.update({
    where: { id },
    data: input,
    include: { category: true },
  });

  await logAdminAction(adminId, 'UPDATE_DOCUMENT', 'devotional_document', id);
  return updated;
}

export async function publishDocument(adminId: string, id: string) {
  const existing = await prisma.devotionalDocument.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Document not found');
  }

  const updated = await prisma.devotionalDocument.update({
    where: { id },
    data: {
      status: DocumentStatus.PUBLISHED,
      publishedAt: existing.publishedAt ?? new Date(),
    },
    include: { category: true },
  });

  await logAdminAction(adminId, 'PUBLISH_DOCUMENT', 'devotional_document', id);
  return updated;
}

export async function unpublishDocument(adminId: string, id: string) {
  const existing = await prisma.devotionalDocument.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Document not found');
  }

  const updated = await prisma.devotionalDocument.update({
    where: { id },
    data: { status: DocumentStatus.UNPUBLISHED },
    include: { category: true },
  });

  await logAdminAction(adminId, 'UNPUBLISH_DOCUMENT', 'devotional_document', id);
  return updated;
}

export async function softDeleteDocument(adminId: string, id: string) {
  const existing = await prisma.devotionalDocument.findFirst({ where: { id, deletedAt: null } });
  if (!existing) {
    throw new NotFoundError('Document not found');
  }

  await prisma.devotionalDocument.update({
    where: { id },
    data: { deletedAt: new Date(), status: DocumentStatus.UNPUBLISHED },
  });

  await logAdminAction(adminId, 'DELETE_DOCUMENT', 'devotional_document', id);
}

export async function getAdminPreviewUrl(id: string) {
  const doc = await prisma.devotionalDocument.findFirst({ where: { id, deletedAt: null } });
  if (!doc) {
    throw new NotFoundError('Document not found');
  }
  const token = createSignedViewToken(doc.pdfKey);
  return {
    previewUrl: `/api/v1/storage/signed/${token}`,
    expiresInSeconds: 300,
  };
}

export async function createCategory(adminId: string, input: CreateCategoryInput) {
  const category = await prisma.devotionalCategory.create({ data: input });
  await logAdminAction(adminId, 'CREATE_CATEGORY', 'devotional_category', category.id);
  return category;
}

export async function updateCategory(adminId: string, id: string, input: UpdateCategoryInput) {
  const category = await prisma.devotionalCategory.update({
    where: { id },
    data: input,
  });
  await logAdminAction(adminId, 'UPDATE_CATEGORY', 'devotional_category', id);
  return category;
}

export async function listSubscriptionPlans() {
  return prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: { priceInr: 'asc' },
  });
}

export async function listAdminUsers(q?: string) {
  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      ...(q
        ? {
            OR: [
              { email: { contains: q, mode: 'insensitive' } },
              { profile: { fullName: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {}),
    },
    include: {
      profile: true,
      roles: true,
      subscriptions: {
        where: { status: SubscriptionStatus.ACTIVE },
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
      aiCreditWallet: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return users.map((u) => ({
    id: u.id,
    email: u.email,
    fullName: u.profile?.fullName ?? '',
    isActive: u.isActive,
    roles: u.roles.map((r) => r.role),
    activeSubscription: u.subscriptions[0]
      ? {
          id: u.subscriptions[0].id,
          planCode: u.subscriptions[0].plan.code,
          planName: u.subscriptions[0].plan.name,
          status: u.subscriptions[0].status,
          currentPeriodEnd: u.subscriptions[0].currentPeriodEnd,
        }
      : null,
    credits: u.aiCreditWallet
      ? {
          explanationCredits: u.aiCreditWallet.explanationCredits,
          imageCredits: u.aiCreditWallet.imageCredits,
        }
      : null,
    createdAt: u.createdAt,
  }));
}

export async function activateUserSubscription(
  adminId: string,
  targetUserId: string,
  planCode: 'MONTHLY' | 'QUARTERLY' | 'YEARLY',
) {
  const user = await prisma.user.findFirst({ where: { id: targetUserId, deletedAt: null } });
  if (!user) throw new NotFoundError('User not found');

  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: planCode } });
  if (!plan) throw new BadRequestError('Subscription plan not found');

  const now = new Date();
  const periodEnd = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

  const subscription = await prisma.$transaction(async (tx) => {
    await tx.subscription.updateMany({
      where: { userId: targetUserId, status: SubscriptionStatus.ACTIVE },
      data: { status: SubscriptionStatus.CANCELLED },
    });

    const created = await tx.subscription.create({
      data: {
        userId: targetUserId,
        planId: plan.id,
        provider: PaymentProviderType.RAZORPAY,
        providerSubId: `admin_grant_${Date.now()}`,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
      include: { plan: true },
    });

    await tx.aICreditWallet.upsert({
      where: { userId: targetUserId },
      update: {
        explanationCredits: plan.explanationAllowance,
        imageCredits: plan.imageAllowance,
        resetAt: periodEnd,
      },
      create: {
        userId: targetUserId,
        explanationCredits: plan.explanationAllowance,
        imageCredits: plan.imageAllowance,
        resetAt: periodEnd,
      },
    });

    return created;
  });

  await logAdminAction(adminId, 'ACTIVATE_USER_PLAN', 'subscription', subscription.id, {
    targetUserId,
    planCode,
  });

  return subscription;
}

export async function deactivateUserSubscription(adminId: string, targetUserId: string) {
  const user = await prisma.user.findFirst({ where: { id: targetUserId, deletedAt: null } });
  if (!user) throw new NotFoundError('User not found');

  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await prisma.$transaction(async (tx) => {
    await tx.subscription.updateMany({
      where: { userId: targetUserId, status: SubscriptionStatus.ACTIVE },
      data: { status: SubscriptionStatus.CANCELLED, currentPeriodEnd: new Date() },
    });

    await tx.aICreditWallet.upsert({
      where: { userId: targetUserId },
      update: { explanationCredits: 5, imageCredits: 2, resetAt: nextMonth },
      create: { userId: targetUserId, explanationCredits: 5, imageCredits: 2, resetAt: nextMonth },
    });
  });

  await logAdminAction(adminId, 'DEACTIVATE_USER_PLAN', 'user', targetUserId);
}

export async function upsertDailyShloka(
  adminId: string,
  data: {
    sanskritText: string;
    transliteration?: string;
    meaningEn: string;
    meaningHi: string;
    source?: string;
    displayDate: string;
  },
) {
  const dateOnly = new Date(data.displayDate);
  dateOnly.setHours(0, 0, 0, 0);
  const shloka = await prisma.dailyShloka.upsert({
    where: { displayDate: dateOnly },
    update: { ...data, displayDate: dateOnly },
    create: { ...data, displayDate: dateOnly },
  });
  await logAdminAction(adminId, 'UPSERT_DAILY_SHLOKA', 'daily_shloka', shloka.id);
  return shloka;
}

export async function createDevotionalThought(
  adminId: string,
  data: { title: string; body: string; language: string; isPublished: boolean },
) {
  const item = await prisma.devotionalContent.create({
    data: { type: 'THOUGHT', ...data, publishDate: new Date() },
  });
  await logAdminAction(adminId, 'CREATE_THOUGHT', 'devotional_content', item.id);
  return item;
}

export async function createFestival(
  adminId: string,
  data: { name: string; description?: string; festivalDate: string; poojaVidhi?: string },
) {
  const item = await prisma.festival.create({
    data: { ...data, festivalDate: new Date(data.festivalDate), isActive: true },
  });
  await logAdminAction(adminId, 'CREATE_FESTIVAL', 'festival', item.id);
  return item;
}

export async function listAdminFestivals() {
  return prisma.festival.findMany({
    orderBy: { festivalDate: 'asc' },
  });
}

export async function deleteFestival(adminId: string, festivalId: string) {
  const existing = await prisma.festival.findUnique({ where: { id: festivalId } });
  if (!existing) throw new NotFoundError('Festival not found');
  await prisma.festival.delete({ where: { id: festivalId } });
  await logAdminAction(adminId, 'DELETE_FESTIVAL', 'festival', festivalId);
}

export async function createAudioTrack(
  adminId: string,
  data: {
    title: string;
    artist?: string;
    category: string;
    language: string;
    audioKey: string;
    durationSec: number;
    isPremium: boolean;
    isPublished: boolean;
  },
) {
  const track = await prisma.bhajan.create({ data });
  await logAdminAction(adminId, 'CREATE_AUDIO_TRACK', 'bhajan', track.id);
  return track;
}
