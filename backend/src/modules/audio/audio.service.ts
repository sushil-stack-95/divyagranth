import { Prisma, RoleName, SubscriptionStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { createSignedViewToken } from '../../services/storage/storage.service';
import { ForbiddenError, NotFoundError } from '../../utils/errors';

export async function listAudioTracks(filters: {
  category?: string;
  language?: string;
  q?: string;
}) {
  const where: Prisma.BhajanWhereInput = {
    isPublished: true,
    deletedAt: null,
    ...(filters.category ? { category: { equals: filters.category, mode: 'insensitive' } } : {}),
    ...(filters.language ? { language: { equals: filters.language, mode: 'insensitive' } } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: 'insensitive' } },
            { artist: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const tracks = await prisma.bhajan.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  return tracks.map((t) => ({
    id: t.id,
    title: t.title,
    artist: t.artist,
    category: t.category,
    language: t.language,
    durationSec: t.durationSec,
    isPremium: t.isPremium,
    coverUrl: t.coverKey ? `/api/v1/storage/signed/${createSignedViewToken(t.coverKey, 900)}` : null,
  }));
}

export async function getAudioStreamUrl(
  bhajanId: string,
  user?: { sub: string; roles: RoleName[] },
) {
  const track = await prisma.bhajan.findFirst({
    where: { id: bhajanId, isPublished: true, deletedAt: null },
  });
  if (!track) throw new NotFoundError('Audio track not found');

  if (track.isPremium) {
    if (!user) throw new ForbiddenError('Premium subscription required for this audio');
    const isAdmin =
      user.roles.includes(RoleName.SUPER_ADMIN) || user.roles.includes(RoleName.CONTENT_ADMIN);
    if (!isAdmin) {
      const activeSub = await prisma.subscription.findFirst({
        where: {
          userId: user.sub,
          status: SubscriptionStatus.ACTIVE,
          OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: new Date() } }],
        },
      });
      if (!activeSub) throw new ForbiddenError('Premium subscription required for this audio');
    }
  }

  const token = createSignedViewToken(track.audioKey, 600);
  return {
    streamUrl: `/api/v1/storage/signed/${token}`,
    expiresInSeconds: 600,
  };
}

export async function listPlaylists(userId?: string) {
  return prisma.playlist.findMany({
    where: {
      OR: [{ isSystem: true }, ...(userId ? [{ userId }] : [])],
    },
    include: {
      items: {
        orderBy: { sortOrder: 'asc' },
        include: {
          bhajan: {
            select: {
              id: true,
              title: true,
              artist: true,
              category: true,
              durationSec: true,
              isPremium: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createPlaylist(userId: string, name: string) {
  return prisma.playlist.create({
    data: { userId, name, isSystem: false },
  });
}

export async function addTrackToPlaylist(userId: string, playlistId: string, bhajanId: string) {
  const playlist = await prisma.playlist.findFirst({ where: { id: playlistId, userId } });
  if (!playlist) throw new NotFoundError('Playlist not found');

  return prisma.playlistItem.upsert({
    where: { playlistId_bhajanId: { playlistId, bhajanId } },
    update: {},
    create: { playlistId, bhajanId },
  });
}

export async function listFavorites(userId: string) {
  const favs = await prisma.audioFavorite.findMany({
    where: { userId },
    include: {
      bhajan: {
        select: {
          id: true,
          title: true,
          artist: true,
          category: true,
          language: true,
          durationSec: true,
          isPremium: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  return favs.map((f) => f.bhajan);
}

export async function toggleFavorite(userId: string, bhajanId: string) {
  const existing = await prisma.audioFavorite.findUnique({
    where: { userId_bhajanId: { userId, bhajanId } },
  });

  if (existing) {
    await prisma.audioFavorite.delete({ where: { id: existing.id } });
    return { favorited: false };
  }

  await prisma.audioFavorite.create({ data: { userId, bhajanId } });
  return { favorited: true };
}
