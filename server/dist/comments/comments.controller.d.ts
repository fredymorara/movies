import { CommentsService } from './comments.service';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    getComments(query: any): Promise<{
        comments: ({
            user: {
                name: string;
                id: string;
                avatarUrl: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tmdbId: number;
            mediaType: string;
            season: number | null;
            episode: number | null;
            userId: string;
            content: string;
        })[];
        nextCursor: string | null;
    }>;
    addComment(req: any, body: any): Promise<{
        user: {
            name: string;
            id: string;
            avatarUrl: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tmdbId: number;
        mediaType: string;
        season: number | null;
        episode: number | null;
        userId: string;
        content: string;
    }>;
}
