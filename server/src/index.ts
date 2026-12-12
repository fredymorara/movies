import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth';
import { commentsRouter } from './routes/comments';
import { watchlistRouter } from './routes/watchlist';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

// Required for rate limiting & secure cookies behind a reverse proxy (e.g. Render, Railway)
app.set('trust proxy', 1);

app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(
  rateLimit({
    windowMs: 60_000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get('/api', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/watchlist', watchlistRouter);

app.use(errorHandler);

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3001);
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}
