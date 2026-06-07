import { ProgressService } from './progress.service';
export declare class ProgressController {
    private readonly progressService;
    constructor(progressService: ProgressService);
    saveProgress(req: any, body: any): Promise<{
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
    getContinueWatching(req: any): Promise<{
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
    getProgress(req: any, tmdbId: string): Promise<{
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
    removeProgress(req: any, tmdbId: string): Promise<{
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
