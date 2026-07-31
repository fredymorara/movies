import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    await this.connectWithRetry();
    this.logger.log('Prisma connected');
  }

  private async connectWithRetry(
    maxAttempts = 5,
    delayMs = 1000,
  ): Promise<void> {
    let attempt = 0;
    while (attempt < maxAttempts) {
      try {
        await this.$connect();
        this.logger.log(
          `Prisma connection established on attempt ${attempt + 1}`,
        );
        return;
      } catch (err) {
        attempt++;
        this.logger.error(`Prisma connection attempt ${attempt} failed:`, err);
        if (attempt >= maxAttempts) {
          this.logger.error('Max Prisma connection attempts reached. Exiting.');
          throw err;
        }
        await new Promise((res) =>
          setTimeout(res, delayMs * Math.pow(2, attempt - 1)),
        );
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Prisma disconnected');
  }
}
