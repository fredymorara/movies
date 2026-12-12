import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { HttpError } from '../lib/errors';
import { asyncHandler } from '../lib/asyncHandler';
import { addWatchlistSchema } from '../lib/validation';
import { requireAuth } from '../middleware/requireAuth';

export const watchlistRouter = Router();

watchlistRouter.use(requireAuth);

watchlistRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user!.userId;
    const rawLimit =
      typeof req.query.limit === 'string'
        ? Number.parseInt(req.query.limit, 10)
        : 20;
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 20;
    const cursor =
      typeof req.query.cursor === 'string' ? req.query.cursor : undefined;

    const items = await prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
    });

    let nextCursor: string | null = null;
    if (items.length > limit) {
      const nextItem = items.pop();
      nextCursor = nextItem?.id || null;
    }

    res.json({ items, nextCursor });
  }),
);

watchlistRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user!.userId;
    const { tmdbId, mediaType, title, posterPath } = addWatchlistSchema.parse(
      req.body,
    );

    const existing = await prisma.watchlistItem.findUnique({
      where: {
        userId_tmdbId_mediaType: { userId, tmdbId, mediaType },
      },
    });

    if (existing) {
      throw new HttpError(409, 'Item already in watchlist');
    }

    const item = await prisma.watchlistItem.create({
      data: {
        userId,
        tmdbId,
        mediaType,
        title,
        posterPath: posterPath ?? null,
      },
    });

    res.status(201).json(item);
  }),
);

watchlistRouter.delete(
  '/:mediaType/:tmdbId',
  asyncHandler(async (req, res) => {
    const userId = req.user!.userId;
    const mediaType = String(req.params.mediaType);
    const tmdbId = Number(req.params.tmdbId);

    if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
      throw new HttpError(400, 'Invalid tmdbId');
    }

    try {
      await prisma.watchlistItem.delete({
        where: {
          userId_tmdbId_mediaType: { userId, tmdbId, mediaType },
        },
      });
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: string }).code === 'P2025'
      ) {
        throw new HttpError(404, 'Watchlist item not found');
      }
      throw err;
    }

    res.json({ success: true });
  }),
);
