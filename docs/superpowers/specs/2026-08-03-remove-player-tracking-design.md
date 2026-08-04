# Remove Player Tracking Design Document

**Date:** 2026-08-03
**Status:** Approved

## 1. Overview
The goal of this project is to completely purge all forms of player tracking, playback progress recording, continue watching history, and related cloud/local persistence mechanisms from both the frontend Next.js application and the NestJS/Prisma backend.

## 2. Architecture & Subsystems To Remove / Modify

### 2.1 Frontend Player & Adapters
- **`src/components/VideoPlayer.tsx`**:
  - Remove all `window.addEventListener('message')` listeners and message event handlers (`handleVideasyMessage`, `handleVidlinkMessage`, `handlePeachifyMessage`, `handleVidsrcMessage`).
  - Remove `useContinueWatching` context consumption, `addToHistory`, and `updateProgress` invocations.
  - Remove `initialTimestamp`, `previousProgress`, and `hasAddedRef`.
  - Simplify `handleSettingToggle` to only toggle the selected adapter without capturing progress.
  - The embedded `<iframe>` will load clean video streams without transmitting or recording user telemetry.
- **`src/lib/player-adapters.ts`**:
  - Remove `timestamp` property from `getEmbedUrl` parameter type.
  - Remove query string appendages that convey timestamps (`&progress=`, `&startAt=`, `&t=`, `&time=`, `&start=`) across all adapters (`videasyAdapter`, `vidlinkAdapter`, `vidsrcAdapter`, `peachifyAdapter`).
- **`src/app/tv/[id]/watch/page.tsx`**:
  - Remove `useContinueWatching` import and hook call.
  - Remove `historyItem` logic; default `selectedSeason` to 1 and `activeEpisode` to 1.

### 2.2 Frontend State & Storage
- **`src/lib/continue-watching.ts`**:
  - Deleted entirely. No read/write operations against `localStorage` key `flic_movies_watch_history`.
- **`src/contexts/ContinueWatchingContext.tsx`**:
  - Deleted entirely.
- **`src/components/ContinueWatchingRow.tsx`**:
  - Deleted entirely.
- **`src/app/layout.tsx`**:
  - Remove `ContinueWatchingProvider` wrapper.
- **`src/app/page.tsx`**:
  - Remove `<ContinueWatchingRow />` and its import.
- **`src/lib/tmdb-types.ts`**:
  - Remove `WatchProgress` interface.
- **`src/components/AuthModal.tsx`**:
  - Update user-facing copy from "track your progress and leave comments" to "manage your watchlist and leave comments".

### 2.3 Backend API & Database
- **`server/src/progress/`**:
  - Delete `progress.controller.ts`, `progress.service.ts`, `progress.module.ts`.
- **`server/src/app.module.ts`**:
  - Remove `ProgressModule` from imports array and `@Module` decorator.
- **`server/prisma/schema.prisma`**:
  - Remove `model WatchProgress` entity.
  - Remove `progress WatchProgress[]` relation from `model User`.
- **Prisma Client**:
  - Run `npx prisma generate` in `server/` directory to rebuild Prisma client types.

## 3. Error Handling & Stability
- Ensure frontend builds cleanly without unused import warnings or missing context errors.
- Ensure backend compiles cleanly with TypeScript without orphaned module references.
