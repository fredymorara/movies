import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCommentDto {
  @IsNotEmpty()
  tmdbId: number; // Will be transformed if needed by ValidationPipe

  @IsString()
  @IsNotEmpty()
  mediaType: string;

  @IsOptional()
  season?: number;

  @IsOptional()
  episode?: number;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(2000, { message: 'Comment is too long (max 2000 characters)' })
  content: string;
}
