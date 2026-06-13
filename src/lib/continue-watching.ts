import type { WatchProgress } from './tmdb-types';

const STORAGE_KEY = 'flic_movies_watch_history';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function isClient(): boolean {
  return globalThis.window !== undefined;
}

function readStorage(): WatchProgress[] {
  if (!isClient()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as WatchProgress[];
  } catch {
    return [];
  }
}

function writeStorage(items: WatchProgress[]): void {
  if (!isClient()) return;
  // Cap to 50 items to prevent infinite growth in local storage
  const cappedItems = [...items]
    .sort((a, b) => new Date(b.lastWatched).getTime() - new Date(a.lastWatched).getTime())
    .slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cappedItems));
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Get full watch history sorted by most recently watched first. */
export function getWatchHistory(): WatchProgress[] {
  const items = readStorage();
  return items.sort(
    (a, b) =>
      new Date(b.lastWatched).getTime() - new Date(a.lastWatched).getTime()
  );
}

/** Add or update an item in the watch history. */
export function addToWatchHistory(item: WatchProgress): void {
  const items = readStorage();
  const index = items.findIndex(
    (i) => i.id === item.id && i.mediaType === item.mediaType
  );
  if (index === -1) {
    items.push(item);
  } else {
    items[index] = { ...items[index], ...item };
  }
  writeStorage(items);
}

/** Update only the progress value for a specific item. */
export function updateWatchProgress(
  id: number,
  mediaType: string,
  progress: number,
  timestamp?: number,
  duration?: number
): void {
  const items = readStorage();
  const index = items.findIndex(
    (i) => i.id === id && i.mediaType === mediaType
  );
  if (index !== -1) {
    items[index].progress = progress;
    if (timestamp !== undefined) items[index].timestamp = timestamp;
    if (duration !== undefined) items[index].duration = duration;
    items[index].lastWatched = new Date().toISOString();
    writeStorage(items);
  }
}
/** Remove an item from the watch history. */
export function removeFromWatchHistory(id: number, mediaType: string): void {
  const items = readStorage();
  const filtered = items.filter(
    (i) => !(i.id === id && i.mediaType === mediaType)
  );
  writeStorage(filtered);
}

/** Check whether an item is already in the watch history. */
export function isInWatchHistory(id: number, mediaType: string): boolean {
  const items = readStorage();
  return items.some((i) => i.id === id && i.mediaType === mediaType);
}
