import { PrismaService } from '../prisma/prisma.service';
export declare class CommentsService {
    private prisma;
    constructor(prisma: PrismaService);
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
    addComment(userId: string, data: any): Promise<{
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
