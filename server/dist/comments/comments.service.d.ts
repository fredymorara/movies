import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { GetCommentsDto } from './dto/get-comments.dto';
export declare class CommentsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    addComment(userId: string, data: CreateCommentDto): Promise<{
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
