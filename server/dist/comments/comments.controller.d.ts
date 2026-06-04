import { CommentsService } from './comments.service';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    getComments(query: any): Promise<{
        comments: ({
            user: {
                id: string;
                name: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            userId: string;
            tmdbId: number;
            mediaType: string;
            season: number | null;
            episode: number | null;
            content: string;
            createdAt: Date;
            updatedAt: Date;
        })[];
        nextCursor: string | null;
    }>;
    addComment(req: any, body: any): Promise<{
        user: {
            id: string;
            name: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        userId: string;
        tmdbId: number;
        mediaType: string;
        season: number | null;
        episode: number | null;
        content: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
