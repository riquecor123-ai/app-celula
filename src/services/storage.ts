import type { FavoriteKind, FavoriteRecord, PlannerWeekEntry } from '../types/acervo';

const FAVORITES_KEY = 'acervo_lider_favorites_v1';
const PLANNER_KEY = 'acervo_lider_planner_52_v1';

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode restrictions gracefully
  }
}

export function loadFavorites(): FavoriteRecord[] {
  const data = safeReadStorage<FavoriteRecord[]>(FAVORITES_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function saveFavorites(records: FavoriteRecord[]): void {
  safeWriteStorage(FAVORITES_KEY, records);
}

export function isItemFavorited(
  records: FavoriteRecord[],
  id: string,
  kind: FavoriteKind
): boolean {
  return records.some((item) => item.id === id && item.kind === kind);
}

export function toggleFavoriteRecord(
  records: FavoriteRecord[],
  id: string,
  kind: FavoriteKind
): FavoriteRecord[] {
  const exists = isItemFavorited(records, id, kind);
  const next = exists
    ? records.filter((item) => !(item.id === id && item.kind === kind))
    : [{ id, kind, savedAt: new Date().toISOString() }, ...records];
  saveFavorites(next);
  return next;
}

export function createInitialPlannerWeeks(): PlannerWeekEntry[] {
  return Array.from({ length: 52 }, (_, index) => ({
    weekNumber: index + 1,
    date: '',
    theme: '',
    activityTitle: '',
    notes: '',
    completed: false,
  }));
}

export function loadPlannerWeeks(): PlannerWeekEntry[] {
  const saved = safeReadStorage<Record<number, PlannerWeekEntry>>(PLANNER_KEY, {});
  const base = createInitialPlannerWeeks();
  return base.map((week) => {
    const existing = saved[week.weekNumber];
    if (!existing) return week;
    return {
      ...week,
      ...existing,
      weekNumber: week.weekNumber,
    };
  });
}

export function savePlannerWeek(entry: PlannerWeekEntry): PlannerWeekEntry[] {
  const saved = safeReadStorage<Record<number, PlannerWeekEntry>>(PLANNER_KEY, {});
  saved[entry.weekNumber] = {
    ...entry,
    updatedAt: new Date().toISOString(),
  };
  safeWriteStorage(PLANNER_KEY, saved);
  return loadPlannerWeeks();
}
