import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);

  constructor(private readonly prisma: PrismaService) {}

  async saveProgress(userId: string, data: any) {
    try {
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

      if (!tmdbId || typeof progress !== 'number') {
        throw new Error('Invalid progress payload');
      }

      return await this.withPrismaRetry(() =>
        this.prisma.watchProgress.upsert({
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
        }),
      );
    } catch (err) {
      this.logger.error('saveProgress failed', err);
      throw err;
    }
  }

  async getContinueWatching(
    userId: string,
    cursor?: string,
    limitStr?: string,
  ) {
    try {
      const limit = limitStr ? Number.parseInt(limitStr, 10) : 20;
      const items = await this.withPrismaRetry(() =>
        this.prisma.watchProgress.findMany({
          where: { userId },
          orderBy: { lastWatched: 'desc' },
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
        }),
      );

      let nextCursor = null;
      if (items.length > limit) {
        const nextItem = items.pop();
        nextCursor = nextItem?.id || null;
      }

      return { items, nextCursor };
    } catch (err) {
      this.logger.error('getContinueWatching failed', err);
      throw err;
    }
  }

  async getProgress(userId: string, tmdbId: number) {
    try {
      return await this.withPrismaRetry(() =>
        this.prisma.watchProgress.findUnique({
          where: {
            userId_tmdbId: {
              userId,
              tmdbId: Number(tmdbId),
            },
          },
        }),
      );
    } catch (err) {
      this.logger.error('getProgress failed', err);
      throw err;
    }
  }

  async removeProgress(userId: string, tmdbId: number) {
    try {
      return await this.withPrismaRetry(() =>
        this.prisma.watchProgress.delete({
          where: {
            userId_tmdbId: {
              userId,
              tmdbId: Number(tmdbId),
            },
          },
        }),
      );
    } catch (err) {
      this.logger.error('removeProgress failed', err);
      throw err;
    }
  }

  private isRetryableError(err: any): boolean {
    if (!err) return false;
    const transientCodes = ['P1001', 'P1002', 'P1008', 'P1017'];
    if (err.code && transientCodes.includes(err.code)) {
      return true;
    }
    const msg = String(err.message || err);
    return (
      msg.includes("Can't reach database server") ||
      msg.includes('Connection pool') ||
      msg.includes('ECONNRESET') ||
      msg.includes('ETIMEDOUT') ||
      msg.includes('ECONNREFUSED') ||
      msg.includes('socket hang up')
    );
  }

  // Generic retry helper for Prisma operations
  private async withPrismaRetry<T>(
    fn: () => Promise<T>,
    maxAttempts = 3,
    delayMs = 500,
  ): Promise<T> {
    let attempt = 0;
    while (attempt < maxAttempts) {
      try {
        return await fn();
      } catch (err) {
        if (!this.isRetryableError(err)) {
          throw err;
        }
        attempt++;
        this.logger.error(`Prisma operation attempt ${attempt} failed:`, err);
        if (attempt >= maxAttempts) {
          this.logger.error(
            'Max Prisma operation attempts reached. Propagating error.',
          );
          throw err;
        }
        await new Promise((res) =>
          setTimeout(res, delayMs * Math.pow(2, attempt - 1)),
        );
      }
    }
    // Should never reach here
    throw new Error('Unexpected retry termination');
  }
}
