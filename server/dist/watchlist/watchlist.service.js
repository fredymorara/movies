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
exports.WatchlistService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let WatchlistService = class WatchlistService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getWatchlist(userId, cursor, limitStr) {
        const limit = limitStr ? Number.parseInt(limitStr, 10) : 20;
        const items = await this.prisma.watchlistItem.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });
        let nextCursor = null;
        if (items.length > limit) {
            const nextItem = items.pop();
            nextCursor = nextItem?.id || null;
        }
        return { items, nextCursor };
    }
    async addToWatchlist(userId, data) {
        const { tmdbId, mediaType, title, posterPath } = data;
        const existing = await this.prisma.watchlistItem.findUnique({
            where: {
                userId_tmdbId_mediaType: {
                    userId,
                    tmdbId: Number(tmdbId),
                    mediaType,
                },
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Item already in watchlist');
        }
        return this.prisma.watchlistItem.create({
            data: {
                userId,
                tmdbId: Number(tmdbId),
                mediaType,
                title,
                posterPath,
            },
        });
    }
    async removeFromWatchlist(userId, tmdbId, mediaType) {
        return this.prisma.watchlistItem.delete({
            where: {
                userId_tmdbId_mediaType: {
                    userId,
                    tmdbId: Number(tmdbId),
                    mediaType,
                },
            },
        });
    }
};
exports.WatchlistService = WatchlistService;
exports.WatchlistService = WatchlistService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WatchlistService);
//# sourceMappingURL=watchlist.service.js.map