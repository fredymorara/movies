# Flic Movies

Flic Movies is a modern, enterprise-grade streaming web application that provides a beautiful, responsive, and seamless experience for discovering and tracking movies and TV shows. 

The project is built as a **monorepo**, featuring a highly optimized **Next.js** frontend for dynamic SEO and user interfaces, paired with a robust, heavily-secured **NestJS** backend for handling user authentication, comments, and watchlists.

---

## 🏗️ Architecture

The application uses a decoupled frontend-backend architecture within a single repository:

1. **Frontend (Vercel)**: Next.js (App Router) handles the UI, routing, and dynamic SEO generation. It fetches movie metadata from the TMDB API via a secure server-side proxy to keep API keys hidden.
2. **Backend (Render)**: A NestJS REST API that manages the user database. It handles JWT authentication, user profiles, watchlists, watch progress, and community comments.
3. **Database (PostgreSQL)**: Managed via Prisma ORM.
4. **Data Source**: The Movie Database (TMDB) API v3.

---

## 🚀 Tech Stack

### Frontend (`/src`)
* **Framework**: Next.js 16 (App Router)
* **Styling**: Tailwind CSS (v4) with custom glassmorphism and matte-black aesthetics
* **State Management**: TanStack React Query (for API caching & pagination)
* **Icons**: Lucide React
* **Testing**: Playwright (E2E)
* **SEO**: Native Next.js dynamic `generateMetadata`, `robots.ts`, and `sitemap.ts`

### Backend (`/server`)
* **Framework**: NestJS 11
* **Database ORM**: Prisma ORM
* **Database**: PostgreSQL (compatible with Neon, Supabase, or local)
* **Authentication**: Passport.js, JWT (`@nestjs/jwt`), bcrypt
* **Security**: Helmet, `@nestjs/throttler` (Rate Limiting), Class Validator
* **Testing**: Jest Unit Tests

---

## 📂 Project Structure

```text
streamvault/
├── src/                      # NEXT.JS FRONTEND
│   ├── app/                  # Next.js App Router (Pages, Layouts, API Routes)
│   ├── components/           # Reusable React components (UI, VideoPlayer, Comments, Skeletons)
│   ├── contexts/             # React Context providers (Auth, Continue Watching)
│   ├── hooks/                # Custom hooks (e.g., useTMDB wrapper)
│   ├── lib/                  # Utilities (TMDB client, Types, Query Client)
│   └── providers/            # Global providers (React Query)
│
├── server/                   # NESTJS BACKEND
│   ├── prisma/               # Database schema (schema.prisma)
│   ├── src/
│   │   ├── auth/             # Authentication module (JWT strategy, guards, DTOs)
│   │   ├── comments/         # Comments logic (CRUD, cursor pagination)
│   │   ├── progress/         # Watch progress tracking
│   │   ├── watchlist/        # User watchlist management
│   │   └── main.ts           # Backend entry point (CORS config, dynamic port, Helmet)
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
pnpm run start:dev      # Start the NestJS backend on port 3001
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
* **Important**: To prevent Vercel from trying to build the NestJS backend, ensure your frontend `tsconfig.json` explicitly excludes the server directory: `"exclude": ["node_modules", "server"]`.

### 2. Backend Deployment (Render.com)
* **Type**: Web Service (Node.js)
* **Root Directory**: `server`
* **Build Command**: `pnpm install && npx prisma generate && pnpm run build`
* **Start Command**: `npx prisma db push && pnpm run start:prod`
* **Environment Variables**: Add `DATABASE_URL`, `JWT_SECRET`, and set `FRONTEND_URL` to your live Vercel domain. Note: Render automatically injects a `PORT` variable, which the NestJS `main.ts` will pick up automatically.

---

## 💡 Core Enterprise Features

* **Advanced Security**: The backend utilizes `helmet` for strict HTTP security headers and `@nestjs/throttler` to enforce rate-limiting against brute-force (auth) and spam (comments) attacks. Passwords are fully hashed with `bcrypt`. DTOs strictly validate all inbound payloads.
* **Cursor Pagination**: The comments, progress, and watchlist APIs all utilize an optimized cursor-based pagination strategy in Prisma to handle massive datasets without degrading database performance.
* **UI Skeletons & Empty States**: Beautiful skeleton loaders stabilize the layout to eliminate cumulative layout shifts (CLS) while dynamic data fetches over the network.
* **Smart Streaming Filter**: Built-in logic checks TMDB release dates to ensure the video player isn't loaded for movies that are strictly "In Theaters Only".
* **Dynamic SEO**: The app automatically fetches trending data to generate `sitemap.xml` and intercepts movie pages to inject dynamic `<title>` and OpenGraph tags.
* **Automated Testing**: Jest unit tests ensure business logic integrity, while Playwright is configured for End-to-End frontend user journey testing.
* **Multi-Server Video Player**: Seamlessly integrates seven streaming embed providers (Videasy, Vidlink, MultiEmbed, Vidnest, VidZee, VixSrc, VidSpark) into a singular UI. It features a completely unified **Cross-Server Progress Tracker** that normalizes watch history percentages, and a robust **Native Browser Fullscreen API** that elevates the exact active iframe perfectly across any device without interfering with the internal player interfaces.
