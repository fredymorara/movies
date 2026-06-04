import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  async getComments(@Query() query: any) {
    // query: tmdbId, mediaType, season, episode, cursor, limit
    return this.commentsService.getComments(query);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async addComment(@Request() req: any, @Body() body: any) {
    return this.commentsService.addComment(req.user.userId, body);
  }
}
