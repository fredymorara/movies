import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  async saveProgress(@Request() req: any, @Body() body: any) {
    return this.progressService.saveProgress(req.user.userId, body);
  }

  @Get()
  async getContinueWatching(
    @Request() req: any,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    return this.progressService.getContinueWatching(
      req.user.userId,
      cursor,
      limit,
    );
  }

  @Get(':tmdbId')
  async getProgress(@Request() req: any, @Param('tmdbId') tmdbId: string) {
    return this.progressService.getProgress(req.user.userId, Number(tmdbId));
  }

  @Delete(':tmdbId')
  async removeProgress(@Request() req: any, @Param('tmdbId') tmdbId: string) {
    return this.progressService.removeProgress(req.user.userId, Number(tmdbId));
  }
}
