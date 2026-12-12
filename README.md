# Flic Movies

Flic Movies is a modern streaming web application for discovering and tracking movies and TV shows.

The project is built as a **monorepo**, featuring an ISR-optimized **Next.js** frontend paired with a lightweight **Express + TypeScript** backend for user authentication, comments, and watchlists.

---

## 🏗️ Architecture

The application uses a decoupled frontend-backend architecture within a single repository:

1. **Frontend (Vercel)**: Next.js (App Router) handles the UI, ISR Server Components, and dynamic SEO generation. It fetches movie metadata from the TMDB API via a server-side proxy with tiered caching to keep API keys hidden and minimize Fluid Compute usage.
2. **Backend (Render)**: An Express + TypeScript REST API that manages the user database. It handles JWT cookie authentication, user profiles, watchlists, and community comments.
3. **Database (PostgreSQL)**: Managed via Prisma ORM.
4. **Data Source**: The Movie Database (TMDB) API v3.

---

## 🚀 Tech Stack

### Frontend (`/src`)
* **Framework**: Next.js 16 (App Router + ISR Server Components)
* **Styling**: Tailwind CSS (v4) with custom glassmorphism and matte-black aesthetics
* **Client Fetching**: Lightweight `useCachedFetch` hook (`AbortController` + 5-minute in-memory TTL cache)
* **Icons**: Lucide React
* **Testing**: Playwright (E2E)
* **SEO**: Native Next.js dynamic `generateMetadata`, `robots.ts`, and `sitemap.ts`

### Backend (`/server`)
* **Framework**: Express + TypeScript
* **Database ORM**: Prisma ORM
* **Database**: PostgreSQL (compatible with Neon, Supabase, or local)
* **Authentication**: `jsonwebtoken` (HTTP-only cookies) + `bcryptjs`
* **Security & Validation**: Helmet, `express-rate-limit`, Zod schemas
* **Testing**: Native Node test runner (`tsx --test`)

---

## 📂 Project Structure

```text
streamvault/
├── src/                      # NEXT.JS FRONTEND
│   ├── app/                  # Next.js App Router (ISR Pages, Layouts, API Proxy)
│   ├── components/           # Reusable React components (UI, VideoPlayer, Comments, Skeletons)
│   ├── contexts/             # React Context providers (Auth)
│   ├── hooks/                # Custom hooks (useTMDB, useWatchlist)
│   └── lib/                  # Utilities (TMDB client, Types, Config, Calendar)
│
├── server/                   # EXPRESS BACKEND
│   ├── prisma/               # Database schema (schema.prisma)
│   ├── src/
│   │   ├── lib/              # Helpers (prisma, auth, validation, errors, asyncHandler)
│   │   ├── middleware/       # requireAuth (JWT verification) & errorHandler
│   │   ├── routes/           # Express routers (auth, comments, watchlist)
│   │   └── index.ts          # Backend entry point (CORS, Helmet, rate limit, routes)
│   └── package.json
│
├── e2e/                      # Playwright E2E Tests
└── package.json              # Root package json
```

---

## 🛠️ Local Development Guide

To rebuild and run this project from scratch, follow these steps:

### 1. Prerequisites
* Node.js (v18 or higher)
* `pnpm` Package Manager
* A PostgreSQL database (can be hosted locally or via Neon.tech / Supabase)
* A [TMDB API Key](https://developer.themoviedb.org/docs)

### 2. Environment Variables

**Frontend (`/.env.local`)**:
```env
NEXT_PUBLIC_APP_NAME="Flic Movies"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:3001/api"
TMDB_API_KEY="your_tmdb_api_key_here"
```

**Backend (`/server/.env`)**:
```env
PORT=3001
FRONTEND_URL="http://localhost:3000"
DATABASE_URL="postgresql://user:password@localhost:5432/flicmovies"
JWT_SECRET="your_super_secret_jwt_string"
```

### 3. Installation & Setup

**Step 1: Setup the Backend**
```bash
cd server
pnpm install
npx prisma db push      # Push schema to your PostgreSQL database
npx prisma generate     # Generate the Prisma Client
pnpm run start:dev      # Start the Express backend on port 3001
```

**Step 2: Setup the Frontend**
Open a new terminal window:
```bash
cd ../     # Go to the root directory where the Next.js app lives
pnpm install
pnpm run dev            # Start the Next.js frontend on port 3000
```

---

## 🌍 Deployment Strategy

Because this is a monorepo, deployment is split into two distinct services:

### 1. Frontend Deployment (Vercel)
* **Framework Preset**: Next.js
* **Root Directory**: `./`
* **Environment Variables**: Add all variables from `.env.local`.
* **Important**: To prevent Vercel from trying to build the backend, ensure your frontend `tsconfig.json` explicitly excludes the server directory: `"exclude": ["node_modules", "server"]`.

### 2. Backend Deployment (Render.com)
* **Type**: Web Service (Node.js)
* **Root Directory**: `server`
* **Build Command**: `pnpm install && npx prisma generate && pnpm run build`
* **Start Command**: `npx prisma db push && pnpm run start:prod`
* **Environment Variables**: Add `DATABASE_URL`, `JWT_SECRET`, and set `FRONTEND_URL` to your live Vercel domain. Note: Render automatically injects a `PORT` variable, which `src/index.ts` picks up automatically.

---

## 💡 Core Features

* **Security & Rate Limiting**: The backend uses `helmet` for HTTP security headers, `express-rate-limit` to protect auth and comment endpoints, `bcryptjs` for password hashing, and `zod` for strict payload validation.
* **Cursor Pagination**: The comments and watchlist APIs use cursor-based pagination in Prisma to handle large datasets cleanly.
* **UI Skeletons & Empty States**: Skeleton loaders stabilize the layout to eliminate cumulative layout shifts (CLS) while dynamic data loads.
* **Smart Streaming Filter**: Built-in logic checks bundled TMDB release dates to warn on movies that are strictly "In Theaters Only".
* **Dynamic SEO**: Server-side `generateMetadata`, `robots.ts`, and `sitemap.ts` provide rich OpenGraph and search metadata.
* **Automated Testing**: Node test runner unit tests cover backend auth/validation logic, and Playwright is configured for End-to-End frontend testing.
* **Multi-Server Video Player**: Integrates streaming embed providers into a unified UI with native fullscreen support.
