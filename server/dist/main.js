"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const app_module_1 = require("./app.module");
async function bootstrap() {
    const requiredEnv = ['DATABASE_URL', 'JWT_SECRET'];
    requiredEnv.forEach((key) => {
        if (!process.env[key]) {
            console.error(`Missing required env var ${key}`);
            process.exit(1);
        }
    });
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useLogger(new common_1.Logger('debug'));
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
    app.setGlobalPrefix('api');
    app.use((0, helmet_1.default)());
    app.use((0, cookie_parser_1.default)());
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
    app.enableCors({
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
    });
    process.on('uncaughtException', (err) => {
        console.error('Uncaught Exception:', err);
        void app.close().then(() => process.exit(1));
    });
    process.on('unhandledRejection', (reason) => {
        console.error('Unhandled Rejection:', reason);
        void app.close().then(() => process.exit(1));
    });
    await app.listen(process.env.PORT ?? 3001, '0.0.0.0');
}
void bootstrap();
//# sourceMappingURL=main.js.map