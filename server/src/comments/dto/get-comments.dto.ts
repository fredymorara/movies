import { IsOptional, IsString } from 'class-validator';

export class GetCommentsDto {
  @IsString()
  tmdbId: string;

  @IsString()
  mediaType: string;

  @IsOptional()
  season?: string;

  @IsOptional()
  episode?: string;

  @IsOptional()
  cursor?: string;

  @IsOptional()
  limit?: string;

  @IsOptional()
  sort?: string;
}
