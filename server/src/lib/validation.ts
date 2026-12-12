import { z } from 'zod';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z]).+$/;
const PASSWORD_COMPLEXITY_MSG =
  'Password must contain at least one uppercase letter, one lowercase letter, and one number or special character';

const passwordRule = z
  .string()
  .min(6, 'Password must be at least 6 characters long')
  .max(64, 'Password is too long')
  .regex(PASSWORD_REGEX, PASSWORD_COMPLEXITY_MSG);

export const registerSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .min(1, 'Email is required')
    .email('Invalid email format')
    .max(255),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .pipe(passwordRule),
  name: z.string().max(100).optional(),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .min(1, 'Email is required')
    .email('Invalid email format')
    .max(255),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .max(64),
});

export const updateProfileSchema = z.object({
  name: z.string().max(100).optional(),
  email: z.string().email('Invalid email format').max(255).optional(),
  password: passwordRule.optional(),
  avatarUrl: z
    .string()
    .url('Avatar URL must be a valid HTTPS URL')
    .refine((url) => url.startsWith('https://'), {
      message: 'Avatar URL must be a valid HTTPS URL',
    })
    .optional(),
});

export const getCommentsQuerySchema = z.object({
  tmdbId: z.coerce.number().int().positive(),
  mediaType: z.enum(['movie', 'tv']),
  season: z.coerce.number().int().nonnegative().optional(),
  episode: z.coerce.number().int().positive().optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(['asc', 'desc']).default('desc'),
});

export const createCommentSchema = z.object({
  tmdbId: z.coerce.number().int().positive(),
  mediaType: z.string().min(1),
  season: z.coerce.number().int().nonnegative().optional(),
  episode: z.coerce.number().int().positive().optional(),
  content: z
    .string()
    .min(1)
    .max(2000, 'Comment is too long (max 2000 characters)'),
});

export const addWatchlistSchema = z.object({
  tmdbId: z.coerce.number().int().positive(),
  mediaType: z.string().min(1),
  title: z.string().min(1),
  posterPath: z.string().nullable().optional(),
});
