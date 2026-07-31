import { PrismaService } from '../prisma/prisma.service';
import { AddToWatchlistDto } from './dto/add-watchlist.dto';
export declare class WatchlistService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getWatchlist(userId: string, cursor?: string, limitStr?: string): Promise<{
        items: {
            id: string;
            createdAt: Date;
            tmdbId: number;
            mediaType: string;
            userId: string;
            title: string;
            posterPath: string | null;
        }[];
        nextCursor: string | null;
    }>;
    addToWatchlist(userId: string, data: AddToWatchlistDto): Promise<{
        id: string;
        createdAt: Date;
        tmdbId: number;
        mediaType: string;
        userId: string;
        title: string;
        posterPath: string | null;
    }>;
    removeFromWatchlist(userId: string, tmdbId: number, mediaType: string): Promise<{
        id: string;
        createdAt: Date;
        tmdbId: number;
        mediaType: string;
        userId: string;
        title: string;
        posterPath: string | null;
    }>;
}
