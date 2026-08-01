import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe, RequestMethod } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  // Verify required environment variables early
  const requiredEnv = ['DATABASE_URL', 'JWT_SECRET'];
  requiredEnv.forEach((key) => {
    if (!process.env[key]) {
      console.error(`Missing required env var ${key}`);
      process.exit(1);
    }
  });

  const app = await NestFactory.create(AppModule);
  // Use NestJS logger for better visibility
  app.useLogger(new Logger('debug'));

  // Required for Rate Limiting & secure cookies behind a reverse proxy (e.g. Render, Heroku)
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  app.setGlobalPrefix('api', {
    exclude: [
      { path: '/', method: RequestMethod.GET },
      { path: 'health', method: RequestMethod.GET }
    ],
  });
  app.use(helmet());
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // Global error handling for uncaught exceptions & unhandled rejections
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    // Graceful shutdown
    void app.close().then(() => process.exit(1));
  });

  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
    void app.close().then(() => process.exit(1));
  });

  const server = app.getHttpServer();
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  await app.listen(process.env.PORT ?? 3001, '0.0.0.0');
}

// Start the application
void bootstrap();
