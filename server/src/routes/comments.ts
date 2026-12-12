import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { prisma } from '../lib/prisma';
import { asyncHandler } from '../lib/asyncHandler';
import { createCommentSchema, getCommentsQuerySchema } from '../lib/validation';
import { requireAuth } from '../middleware/requireAuth';

export const commentsRouter = Router();

const postCommentRateLimit = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

commentsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { tmdbId, mediaType, season, episode, cursor, limit, sort } =
      getCommentsQuerySchema.parse(req.query);

    const where: {
      tmdbId: number;
      mediaType: string;
      season?: number;
      episode?: number;
    } = {
      tmdbId,
      mediaType,
    };

    if (season !== undefined) where.season = season;
    if (episode !== undefined) where.episode = episode;

    const comments = await prisma.comment.findMany({
      where,
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: sort },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });

    let nextCursor: string | null = null;
    if (comments.length > limit) {
      const nextItem = comments.pop();
      nextCursor = nextItem?.id || null;
    }

    res.json({ comments, nextCursor });
  }),
);

commentsRouter.post(
  '/',
  postCommentRateLimit,
  requireAuth,
  asyncHandler(async (req, res) => {
    const { tmdbId, mediaType, season, episode, content } =
      createCommentSchema.parse(req.body);

    const comment = await prisma.comment.create({
      data: {
        userId: req.user!.userId,
        tmdbId,
        mediaType,
        season: season ?? null,
        episode: episode ?? null,
        content,
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });

    res.status(201).json(comment);
  }),
);
