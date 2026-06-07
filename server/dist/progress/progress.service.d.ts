import { PrismaService } from '../prisma/prisma.service';
export declare class ProgressService {
    private prisma;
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
    getContinueWatching(userId: string): Promise<{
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
    }[]>;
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
}
