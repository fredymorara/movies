# Remove Player Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completely eliminate all player tracking, playback progress recording, local storage history, and backend progress endpoints from the project.

**Architecture:** Purge player event message listeners and timestamp URL query parameters on the frontend, remove `ContinueWatchingContext`, `continue-watching.ts`, and `ContinueWatchingRow.tsx`, delete the backend `ProgressModule`, update the Prisma schema, and regenerate the Prisma client.

**Tech Stack:** Next.js 16 (App Router), Tailwind CSS v4, NestJS 11, Prisma ORM, TypeScript.

## Global Constraints
- Preserve video streaming playback functionality cleanly across all player adapters without sending/tracking user progress or timestamps.
- Zero leftover references to `WatchProgress`, `ContinueWatchingContext`, or `/progress` endpoints.
- Ensure both frontend and backend build/typecheck without errors.

---

### Task 1: Clean Player Adapters and VideoPlayer
**Files:**
- Modify: `src/lib/player-adapters.ts`
- Modify: `src/components/VideoPlayer.tsx`
- Modify: `src/app/tv/[id]/watch/page.tsx`

**Interfaces:**
- `PlayerAdapter.getEmbedUrl`: Takes `{ mediaType, tmdbId, season?, episode?, autoPlay?, autoSkip? }` without `timestamp`.
- `VideoPlayer`: Renders video player iframe cleanly without message listeners or history context calls.

- [ ] **Step 1: Update `player-adapters.ts` to remove timestamp parameters**
Remove `timestamp` from `PlayerAdapter` parameter type and adapter implementations (`videasy`, `vidlink`, `vidsrc`, `peachify`).

- [ ] **Step 2: Update `VideoPlayer.tsx` to remove tracking logic**
Remove `useContinueWatching` import and hook, remove `hasAddedRef`, `previousProgress`, `initialTimestamp`, message listener `useEffect`, and simplify `handleSettingToggle`.

- [ ] **Step 3: Update `src/app/tv/[id]/watch/page.tsx`**
Remove `useContinueWatching` and `historyItem` references; initialize season and episode directly.

---

### Task 2: Remove Continue Watching Context, Library, and UI Rows
**Files:**
- Delete: `src/lib/continue-watching.ts`
- Delete: `src/contexts/ContinueWatchingContext.tsx`
- Delete: `src/components/ContinueWatchingRow.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/lib/tmdb-types.ts`
- Modify: `src/components/AuthModal.tsx`

- [ ] **Step 1: Delete `src/lib/continue-watching.ts`, `src/contexts/ContinueWatchingContext.tsx`, and `src/components/ContinueWatchingRow.tsx`**

- [ ] **Step 2: Update `src/app/layout.tsx`**
Remove `ContinueWatchingProvider` import and wrapper.

- [ ] **Step 3: Update `src/app/page.tsx`**
Remove `ContinueWatchingRow` import and JSX element.

- [ ] **Step 4: Update `src/lib/tmdb-types.ts`**
Remove `WatchProgress` interface.

- [ ] **Step 5: Update `src/components/AuthModal.tsx`**
Update copy mentioning progress tracking to watchlist/commenting.

---

### Task 3: Remove Backend Progress Module & Prisma Model
**Files:**
- Delete: `server/src/progress/progress.controller.ts`
- Delete: `server/src/progress/progress.service.ts`
- Delete: `server/src/progress/progress.module.ts`
- Modify: `server/src/app.module.ts`
- Modify: `server/prisma/schema.prisma`

- [ ] **Step 1: Delete `server/src/progress/` folder**

- [ ] **Step 2: Update `server/src/app.module.ts`**
Remove `ProgressModule` import and entry in `@Module.imports`.

- [ ] **Step 3: Update `server/prisma/schema.prisma`**
Remove `model WatchProgress` and `progress WatchProgress[]` relation from `User`.

- [ ] **Step 4: Regenerate Prisma Client in `server/`**
Run `npx prisma generate` inside `server/`.

---

### Task 4: Verification and Typechecking
**Files:**
- Test/Verify: Frontend & Backend builds

- [ ] **Step 1: Run frontend build/typecheck**
Verify frontend compiles with `pnpm run build` or `pnpm exec tsc --noEmit`.

- [ ] **Step 2: Run backend build/typecheck**
Verify backend compiles in `server/` with `pnpm run build` or `pnpm exec tsc --noEmit`.
