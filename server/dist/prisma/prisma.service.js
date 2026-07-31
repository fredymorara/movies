"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PrismaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let PrismaService = PrismaService_1 = class PrismaService extends client_1.PrismaClient {
    logger = new common_1.Logger(PrismaService_1.name);
    async onModuleInit() {
        await this.connectWithRetry();
        this.logger.log('Prisma connected');
    }
    async connectWithRetry(maxAttempts = 5, delayMs = 1000) {
        let attempt = 0;
        while (attempt < maxAttempts) {
            try {
                await this.$connect();
                this.logger.log(`Prisma connection established on attempt ${attempt + 1}`);
                return;
            }
            catch (err) {
                attempt++;
                this.logger.error(`Prisma connection attempt ${attempt} failed:`, err);
                if (attempt >= maxAttempts) {
                    this.logger.error('Max Prisma connection attempts reached. Exiting.');
                    throw err;
                }
                await new Promise((res) => setTimeout(res, delayMs * Math.pow(2, attempt - 1)));
            }
        }
    }
    async onModuleDestroy() {
        await this.$disconnect();
        this.logger.log('Prisma disconnected');
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = PrismaService_1 = __decorate([
    (0, common_1.Injectable)()
], PrismaService);
//# sourceMappingURL=prisma.service.js.map