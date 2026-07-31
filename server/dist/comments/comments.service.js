"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CommentsService = class CommentsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getComments(query) {
        const { tmdbId, mediaType, season, episode, cursor, limit = '20', sort = 'desc', } = query;
        const whereClause = {
            tmdbId: Number(tmdbId),
            mediaType,
        };
        if (season !== undefined)
            whereClause.season = Number(season);
        if (episode !== undefined)
            whereClause.episode = Number(episode);
        const comments = await this.prisma.comment.findMany({
            where: whereClause,
            take: Number(limit) + 1,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: sort === 'asc' ? 'asc' : 'desc' },
            include: {
                user: {
                    select: { id: true, name: true, avatarUrl: true },
                },
            },
        });
        let nextCursor = null;
        if (comments.length > Number(limit)) {
            const nextItem = comments.pop();
            nextCursor = nextItem?.id || null;
        }
        return {
            comments,
            nextCursor,
        };
    }
    async addComment(userId, data) {
        const { tmdbId, mediaType, season, episode, content } = data;
        return this.prisma.comment.create({
            data: {
                userId,
                tmdbId: Number(tmdbId),
                mediaType,
                season: season ? Number(season) : null,
                episode: episode ? Number(episode) : null,
                content,
            },
            include: {
                user: {
                    select: { id: true, name: true, avatarUrl: true },
                },
            },
        });
    }
};
exports.CommentsService = CommentsService;
exports.CommentsService = CommentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CommentsService);
//# sourceMappingURL=comments.service.js.map