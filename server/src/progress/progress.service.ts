import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async saveProgress(userId: string, data: any) {
    const {
      tmdbId,
      mediaType,
      title,
      posterPath,
      progress,
      timestamp,
      duration,
      season,
      episode,
      episodeTitle,
    } = data;

    // We use upsert to create or update the progress for a specific media item
    return this.prisma.watchProgress.upsert({
      where: {
        userId_tmdbId: {
          userId,
          tmdbId: Number(tmdbId),
        },
      },
      update: {
        progress,
        timestamp,
        duration,
        season,
        episode,
        episodeTitle,
        lastWatched: new Date(),
      },
      create: {
        userId,
        tmdbId: Number(tmdbId),
        mediaType,
        title,
        posterPath,
        progress,
        timestamp,
        duration,
        season,
        episode,
        episodeTitle,
      },
    });
  }

  async getContinueWatching(
    userId: string,
    cursor?: string,
    limitStr?: string,
  ) {
    const limit = limitStr ? Number.parseInt(limitStr, 10) : 20;
    const items = await this.prisma.watchProgress.findMany({
      where: { userId },
      orderBy: { lastWatched: 'desc' },
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
    });

    let nextCursor = null;
    if (items.length > limit) {
      const nextItem = items.pop();
      nextCursor = nextItem?.id || null;
    }

    return { items, nextCursor };
  }

  async getProgress(userId: string, tmdbId: number) {
    return this.prisma.watchProgress.findUnique({
      where: {
        userId_tmdbId: {
          userId,
          tmdbId: Number(tmdbId),
        },
      },
    });
  }

  async removeProgress(userId: string, tmdbId: number) {
    return this.prisma.watchProgress.delete({
      where: {
        userId_tmdbId: {
          userId,
          tmdbId: Number(tmdbId),
        },
      },
    });
  }
}
