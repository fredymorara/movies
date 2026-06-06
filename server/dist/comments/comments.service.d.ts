import { PrismaService } from '../prisma/prisma.service';
export declare class CommentsService {
    private prisma;
    constructor(prisma: PrismaService);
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
    addComment(userId: string, data: any): Promise<{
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
