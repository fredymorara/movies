import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CommentsModule } from './comments/comments.module';
import { ProgressModule } from './progress/progress.module';
import { WatchlistModule } from './watchlist/watchlist.module';

@Module({
  imports: [PrismaModule, AuthModule, CommentsModule, ProgressModule, WatchlistModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
