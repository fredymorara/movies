<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:project-context -->
# Flic Movies Project Memory & Guidelines

## 🏗️ Architecture & Stack
- **Type**: Monorepo with decoupled frontend and backend.
- **Frontend (`/src`)**: Next.js 16 (App Router), Tailwind CSS v4, TanStack React Query v5, Lucide React.
- **Backend (`/server`)**: NestJS 11, Prisma ORM, PostgreSQL.
- **Data Source**: The Movie Database (TMDB) API v3.

## 📂 Key Directories
- `src/`: Next.js frontend code. UI components, pages, hooks, and providers.
- `server/`: NestJS backend. Contains modules (`auth`, `comments`, `progress`, `watchlist`) and the Prisma schema (`server/prisma/schema.prisma`).
- `e2e/`: Playwright end-to-end tests.

## 🛠️ Commands & Development
- **Frontend**: Run `pnpm run dev` in the root directory (starts on port 3000).
- **Backend**: Run `pnpm run start:dev` inside the `server/` directory (starts on port 3001).
- **Prisma**: All Prisma commands (`npx prisma db push`, `npx prisma generate`) must be executed inside the `server/` directory.

## 🎨 UI / Design Rules
- The UI follows a matte-black and glassmorphism aesthetic.
- Components use `lucide-react` for icons and are styled exclusively with Tailwind CSS (v4).
- Utilize React Query for all data fetching and pagination.
- Ensure skeletons are implemented for loading states to prevent Cumulative Layout Shift (CLS).

## 🚀 Deployment
- **Frontend**: Deployed on Vercel. (Ensure `server/` directory is excluded from Next.js builds).
- **Backend**: Deployed on Render.com.
<!-- END:project-context -->
