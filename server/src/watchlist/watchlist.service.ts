import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToWatchlistDto } from './dto/add-watchlist.dto';

@Injectable()
export class WatchlistService {
  constructor(private prisma: PrismaService) {}

  async getWatchlist(userId: string) {
    return this.prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addToWatchlist(userId: string, data: AddToWatchlistDto) {
    const { tmdbId, mediaType, title, posterPath } = data;

    const existing = await this.prisma.watchlistItem.findUnique({
      where: {
        userId_tmdbId_mediaType: {
          userId,
          tmdbId: Number(tmdbId),
          mediaType,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Item already in watchlist');
    }

    return this.prisma.watchlistItem.create({
      data: {
        userId,
        tmdbId: Number(tmdbId),
        mediaType,
        title,
        posterPath,
      },
    });
  }

  async removeFromWatchlist(userId: string, tmdbId: number, mediaType: string) {
    return this.prisma.watchlistItem.delete({
      where: {
        userId_tmdbId_mediaType: {
          userId,
          tmdbId: Number(tmdbId),
          mediaType,
        },
      },
    });
  }
}
