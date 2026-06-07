import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { GetCommentsDto } from './dto/get-comments.dto';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    getComments(query: GetCommentsDto): Promise<{
        comments: ({
            user: {
                name: string;
                avatarUrl: string | null;
                id: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tmdbId: number;
            mediaType: string;
            season: number | null;
            episode: number | null;
            content: string;
            userId: string;
        })[];
        nextCursor: string | null;
    }>;
    addComment(req: any, body: CreateCommentDto): Promise<{
        user: {
            name: string;
            avatarUrl: string | null;
            id: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tmdbId: number;
        mediaType: string;
        season: number | null;
        episode: number | null;
        content: string;
        userId: string;
    }>;
}
