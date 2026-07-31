import { PrismaService } from '../prisma/prisma.service';
export declare class ProgressService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    saveProgress(userId: string, data: any): Promise<{
        id: string;
        progress: number;
        tmdbId: number;
        mediaType: string;
        season: number | null;
        episode: number | null;
        userId: string;
        title: string;
        posterPath: string | null;
        timestamp: number;
        duration: number;
        episodeTitle: string | null;
        lastWatched: Date;
    }>;
    getContinueWatching(userId: string, cursor?: string, limitStr?: string): Promise<{
        items: {
            id: string;
            progress: number;
            tmdbId: number;
            mediaType: string;
            season: number | null;
            episode: number | null;
            userId: string;
            title: string;
            posterPath: string | null;
            timestamp: number;
            duration: number;
            episodeTitle: string | null;
            lastWatched: Date;
        }[];
        nextCursor: string | null;
    }>;
    getProgress(userId: string, tmdbId: number): Promise<{
        id: string;
        progress: number;
        tmdbId: number;
        mediaType: string;
        season: number | null;
        episode: number | null;
        userId: string;
        title: string;
        posterPath: string | null;
        timestamp: number;
        duration: number;
        episodeTitle: string | null;
        lastWatched: Date;
    } | null>;
    removeProgress(userId: string, tmdbId: number): Promise<{
        id: string;
        progress: number;
        tmdbId: number;
        mediaType: string;
        season: number | null;
        episode: number | null;
        userId: string;
        title: string;
        posterPath: string | null;
        timestamp: number;
        duration: number;
        episodeTitle: string | null;
        lastWatched: Date;
    }>;
    private isRetryableError;
    private withPrismaRetry;
}
