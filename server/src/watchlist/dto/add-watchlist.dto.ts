import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AddToWatchlistDto {
  @IsNotEmpty()
  tmdbId: number;

  @IsString()
  @IsNotEmpty()
  mediaType: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  posterPath?: string;
}
