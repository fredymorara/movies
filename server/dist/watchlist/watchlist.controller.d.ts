import { WatchlistService } from './watchlist.service';
import { AddToWatchlistDto } from './dto/add-watchlist.dto';
export declare class WatchlistController {
    private readonly watchlistService;
    constructor(watchlistService: WatchlistService);
    getWatchlist(req: any): Promise<{
        id: string;
        createdAt: Date;
        tmdbId: number;
        mediaType: string;
        userId: string;
        title: string;
        posterPath: string | null;
    }[]>;
    addToWatchlist(req: any, body: AddToWatchlistDto): Promise<{
        id: string;
        createdAt: Date;
        tmdbId: number;
        mediaType: string;
        userId: string;
        title: string;
        posterPath: string | null;
    }>;
    removeFromWatchlist(req: any, mediaType: string, tmdbId: string): Promise<{
        id: string;
        createdAt: Date;
        tmdbId: number;
        mediaType: string;
        userId: string;
        title: string;
        posterPath: string | null;
    }>;
}
