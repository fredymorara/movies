# StreamVault API Server

Lightweight Express + TypeScript + Prisma backend.

## Folder Structure

- `src/index.ts` — Express app setup (security headers, CORS, cookies, rate limiting, and route mounting)
- `src/routes/` — Route handlers for `/api/auth`, `/api/comments`, and `/api/watchlist`
- `src/middleware/` — `requireAuth` (JWT cookie/Bearer verification) and `errorHandler` (JSON error responses)
- `src/lib/` — Shared helpers (`prisma.ts`, `auth.ts`, `validation.ts`, `errors.ts`, `asyncHandler.ts`)
- `prisma/schema.prisma` — Database models (`User`, `WatchlistItem`, `Comment`)

## Scripts

```bash
pnpm dev        # Start development server with live reload
pnpm typecheck  # Run TypeScript type checking
pnpm build      # Compile TypeScript to dist/
pnpm start      # Run compiled production server (node dist/index.js)
pnpm test       # Run unit tests (no database required)
```
