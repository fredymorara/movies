import { PrismaService } from '../prisma/prisma.service';
export declare class WatchlistService {
    private prisma;
    constructor(prisma: PrismaService);
    getWatchlist(userId: string): Promise<{
        id: string;
        createdAt: Date;
        tmdbId: number;
        mediaType: string;
        userId: string;
        title: string;
        posterPath: string | null;
    }[]>;
    addToWatchlist(userId: string, data: any): Promise<{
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
