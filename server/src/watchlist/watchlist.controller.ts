import { Controller, Post, Get, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { WatchlistService } from './watchlist.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AddToWatchlistDto } from './dto/add-watchlist.dto';

@UseGuards(JwtAuthGuard)
@Controller('watchlist')
export class WatchlistController {
  constructor(private readonly watchlistService: WatchlistService) {}

  @Get()
  async getWatchlist(@Request() req: any) {
    return this.watchlistService.getWatchlist(req.user.userId);
  }

  @Post()
  async addToWatchlist(@Request() req: any, @Body() body: AddToWatchlistDto) {
    return this.watchlistService.addToWatchlist(req.user.userId, body);
  }

  @Delete(':mediaType/:tmdbId')
  async removeFromWatchlist(
    @Request() req: any,
    @Param('mediaType') mediaType: string,
    @Param('tmdbId') tmdbId: string,
  ) {
    return this.watchlistService.removeFromWatchlist(req.user.userId, Number(tmdbId), mediaType);
  }
}
