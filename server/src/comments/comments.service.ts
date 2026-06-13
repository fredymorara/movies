import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { GetCommentsDto } from './dto/get-comments.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getComments(query: GetCommentsDto) {
    const {
      tmdbId,
      mediaType,
      season,
      episode,
      cursor,
      limit = '20',
      sort = 'desc',
    } = query;

    const whereClause: any = {
      tmdbId: Number(tmdbId),
      mediaType,
    };

    if (season !== undefined) whereClause.season = Number(season);
    if (episode !== undefined) whereClause.episode = Number(episode);

    const comments = await this.prisma.comment.findMany({
      where: whereClause,
      take: Number(limit) + 1, // Fetch one extra to check if there are more
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: sort === 'asc' ? 'asc' : 'desc' },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });

    let nextCursor = null;
    if (comments.length > Number(limit)) {
      const nextItem = comments.pop();
      nextCursor = nextItem?.id || null;
    }

    return {
      comments,
      nextCursor,
    };
  }

  async addComment(userId: string, data: CreateCommentDto) {
    const { tmdbId, mediaType, season, episode, content } = data;

    return this.prisma.comment.create({
      data: {
        userId,
        tmdbId: Number(tmdbId),
        mediaType,
        season: season ? Number(season) : null,
        episode: episode ? Number(episode) : null,
        content,
      },
      include: {
        user: {
          select: { id: true, name: true, avatarUrl: true },
        },
      },
    });
  }
}
