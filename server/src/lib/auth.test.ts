import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { signAuthToken, verifyAuthToken } from './auth';
import {
  addWatchlistSchema,
  createCommentSchema,
  loginSchema,
  registerSchema,
} from './validation';

describe('auth token helpers', () => {
  it('signs and verifies a JWT payload', () => {
    const token = signAuthToken({ sub: 'user-123', email: 'dev@example.com' });
    const decoded = verifyAuthToken(token);

    assert.equal(decoded.sub, 'user-123');
    assert.equal(decoded.email, 'dev@example.com');
  });

  it('rejects an invalid JWT', () => {
    assert.throws(() => verifyAuthToken('not-a-valid-token'));
  });
});

describe('zod validation schemas', () => {
  it('accepts a valid registration payload', () => {
    const parsed = registerSchema.parse({
      email: 'dev@example.com',
      password: 'Password1!',
      name: 'Junior Dev',
    });

    assert.equal(parsed.email, 'dev@example.com');
    assert.equal(parsed.name, 'Junior Dev');
  });

  it('rejects a weak password on registration', () => {
    assert.throws(() =>
      registerSchema.parse({
        email: 'dev@example.com',
        password: 'weak',
      }),
    );
  });

  it('validates login payloads', () => {
    const parsed = loginSchema.parse({
      email: 'dev@example.com',
      password: 'Password1!',
    });

    assert.equal(parsed.email, 'dev@example.com');
  });

  it('coerces numeric comment fields and rejects empty content', () => {
    const parsed = createCommentSchema.parse({
      tmdbId: '550',
      mediaType: 'movie',
      content: 'Great movie!',
    });

    assert.equal(parsed.tmdbId, 550);
    assert.throws(() =>
      createCommentSchema.parse({
        tmdbId: 550,
        mediaType: 'movie',
        content: '',
      }),
    );
  });

  it('validates watchlist payloads', () => {
    const parsed = addWatchlistSchema.parse({
      tmdbId: 550,
      mediaType: 'movie',
      title: 'Fight Club',
      posterPath: null,
    });

    assert.equal(parsed.tmdbId, 550);
    assert.equal(parsed.posterPath, null);
  });
});
