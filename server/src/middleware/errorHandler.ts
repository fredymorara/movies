import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../lib/errors';

/** Global Express error handler returning clean JSON error responses. */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: err.issues[0]?.message || 'Validation failed',
      errors: err.issues,
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  console.error('Unhandled server error:', err);
  res.status(500).json({ message: 'Internal server error' });
}
