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
var ProgressService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProgressService = ProgressService_1 = class ProgressService {
    prisma;
    logger = new common_1.Logger(ProgressService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async saveProgress(userId, data) {
        try {
            const { tmdbId, mediaType, title, posterPath, progress, timestamp, duration, season, episode, episodeTitle, } = data;
            if (!tmdbId || typeof progress !== 'number') {
                throw new Error('Invalid progress payload');
            }
            return await this.withPrismaRetry(() => this.prisma.watchProgress.upsert({
                where: {
                    userId_tmdbId: {
                        userId,
                        tmdbId: Number(tmdbId),
                    },
                },
                update: {
                    progress,
                    timestamp,
                    duration,
                    season,
                    episode,
                    episodeTitle,
                    lastWatched: new Date(),
                },
                create: {
                    userId,
                    tmdbId: Number(tmdbId),
                    mediaType,
                    title,
                    posterPath,
                    progress,
                    timestamp,
                    duration,
                    season,
                    episode,
                    episodeTitle,
                },
            }));
        }
        catch (err) {
            this.logger.error('saveProgress failed', err);
            throw err;
        }
    }
    async getContinueWatching(userId, cursor, limitStr) {
        try {
            const limit = limitStr ? Number.parseInt(limitStr, 10) : 20;
            const items = await this.withPrismaRetry(() => this.prisma.watchProgress.findMany({
                where: { userId },
                orderBy: { lastWatched: 'desc' },
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
            }));
            let nextCursor = null;
            if (items.length > limit) {
                const nextItem = items.pop();
                nextCursor = nextItem?.id || null;
            }
            return { items, nextCursor };
        }
        catch (err) {
            this.logger.error('getContinueWatching failed', err);
            throw err;
        }
    }
    async getProgress(userId, tmdbId) {
        try {
            return await this.withPrismaRetry(() => this.prisma.watchProgress.findUnique({
                where: {
                    userId_tmdbId: {
                        userId,
                        tmdbId: Number(tmdbId),
                    },
                },
            }));
        }
        catch (err) {
            this.logger.error('getProgress failed', err);
            throw err;
        }
    }
    async removeProgress(userId, tmdbId) {
        try {
            return await this.withPrismaRetry(() => this.prisma.watchProgress.delete({
                where: {
                    userId_tmdbId: {
                        userId,
                        tmdbId: Number(tmdbId),
                    },
                },
            }));
        }
        catch (err) {
            this.logger.error('removeProgress failed', err);
            throw err;
        }
    }
    isRetryableError(err) {
        if (!err)
            return false;
        const transientCodes = ['P1001', 'P1002', 'P1008', 'P1017'];
        if (err.code && transientCodes.includes(err.code)) {
            return true;
        }
        const msg = String(err.message || err);
        return (msg.includes("Can't reach database server") ||
            msg.includes('Connection pool') ||
            msg.includes('ECONNRESET') ||
            msg.includes('ETIMEDOUT') ||
            msg.includes('ECONNREFUSED') ||
            msg.includes('socket hang up'));
    }
    async withPrismaRetry(fn, maxAttempts = 3, delayMs = 500) {
        let attempt = 0;
        while (attempt < maxAttempts) {
            try {
                return await fn();
            }
            catch (err) {
                if (!this.isRetryableError(err)) {
                    throw err;
                }
                attempt++;
                this.logger.error(`Prisma operation attempt ${attempt} failed:`, err);
                if (attempt >= maxAttempts) {
                    this.logger.error('Max Prisma operation attempts reached. Propagating error.');
                    throw err;
                }
                await new Promise((res) => setTimeout(res, delayMs * Math.pow(2, attempt - 1)));
            }
        }
        throw new Error('Unexpected retry termination');
    }
};
exports.ProgressService = ProgressService;
exports.ProgressService = ProgressService = ProgressService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProgressService);
//# sourceMappingURL=progress.service.js.map