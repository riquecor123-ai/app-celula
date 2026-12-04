import type {
  FavoriteKind,
  FavoriteRecord,
  PlannerChecklistState,
  PlannerCommunicationChecklist,
  PlannerPlan,
  PlannerWeekEntry,
  WhatsAppRecentRecord,
} from '../types/acervo';
import { getActivityById } from '../data';
import { PLANNER_TEMPLATE_52 } from '../data/plannerTemplate';

const FAVORITES_KEY = 'acervo_lider_favorites_v1';
const PLANNER_PLAN_KEY = 'acervo_lider_planner_annual_v2';
const WHATSAPP_RECENT_KEY = 'acervo_lider_whatsapp_recent_v1';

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

export function createEmptyChecklist(): PlannerChecklistState {
  return {
    materiais: false,
    passagem: false,
    palavra: false,
    dinamica: false,
    ambiente: false,
    convite: false,
  };
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIsoDatePtBr(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function createInitialPlannerWeeks(
  startDate = '',
  defaultTime = ''
): PlannerWeekEntry[] {
  return PLANNER_TEMPLATE_52.map((tpl) => {
    const act = getActivityById(tpl.activityId);
    const title = act?.title ?? `Semana ${String(tpl.weekNumber).padStart(2, '0')}`;
    const computedDate = startDate
      ? addDaysToIsoDate(startDate, (tpl.weekNumber - 1) * 7)
      : '';
    return {
      weekNumber: tpl.weekNumber,
      date: computedDate,
      time: defaultTime,
      theme: title,
      activityTitle: title,
      activityId: tpl.activityId,
      originalActivityId: tpl.activityId,
      complementaryActivityId: null,
      status: 'planejado',
      completed: false,
      completedAt: null,
      notes: '',
      checklist: createEmptyChecklist(),
    };
  });
}

export function createDefaultPlannerPlan(): PlannerPlan {
  const now = new Date().toISOString();
  return {
    config: {
      configured: false,
      cellName: '',
      startDate: '',
      weekday: 'Quarta-feira',
      defaultTime: '',
      cycleId: `ciclo-${new Date().getFullYear()}-1`,
      createdAt: now,
    },
    weeks: createInitialPlannerWeeks(),
    extraMeetings: [],
    history: [],
  };
}

export function loadPlannerPlan(): PlannerPlan {
  const fallback = createDefaultPlannerPlan();
  const saved = safeReadStorage<PlannerPlan | null>(PLANNER_PLAN_KEY, null);
  if (!saved || !saved.config || !Array.isArray(saved.weeks)) {
    return fallback;
  }

  const savedByWeek = new Map<number, PlannerWeekEntry>();
  saved.weeks.forEach((w) => {
    if (w && typeof w.weekNumber === 'number') {
      savedByWeek.set(w.weekNumber, w);
    }
  });

  const mergedWeeks = createInitialPlannerWeeks(
    saved.config.startDate,
    saved.config.defaultTime
  ).map((base) => {
    const existing = savedByWeek.get(base.weekNumber);
    if (!existing) return base;
    const resolvedActivityId =
      existing.activityId && getActivityById(existing.activityId)
        ? existing.activityId
        : base.originalActivityId;
    const resolvedAct = getActivityById(resolvedActivityId);
    return {
      ...base,
      ...existing,
      weekNumber: base.weekNumber,
      originalActivityId: base.originalActivityId,
      activityId: resolvedActivityId,
      activityTitle: resolvedAct?.title ?? existing.activityTitle ?? base.activityTitle,
      theme: resolvedAct?.title ?? existing.theme ?? base.theme,
      checklist: {
        ...createEmptyChecklist(),
        ...(existing.checklist ?? {}),
      },
      communicationChecklist: {
        ...createEmptyCommunicationChecklist(),
        ...(existing.communicationChecklist ?? {}),
      },
      status: (existing.completed
        ? 'realizado'
        : existing.status === 'reagendado'
        ? 'reagendado'
        : 'planejado') as PlannerWeekEntry['status'],
    };
  });

  return {
    config: {
      ...fallback.config,
      ...saved.config,
    },
    weeks: mergedWeeks,
    extraMeetings: Array.isArray(saved.extraMeetings) ? saved.extraMeetings : [],
    history: Array.isArray(saved.history) ? saved.history : [],
  };
}

export function createEmptyCommunicationChecklist(): PlannerCommunicationChecklist {
  return {
    convitePreparado: false,
    lembretePreparado: false,
    materiaisComunicados: false,
    agradecimentoPreparado: false,
    desafioCompartilhado: false,
  };
}

/**
 * Privacy-preserving recent WhatsApp templates history.
 * Stores ONLY template ID and ISO timestamp — NEVER personalized text, names, or prayer requests.
 */
export function loadRecentWhatsAppMessages(): WhatsAppRecentRecord[] {
  const data = safeReadStorage<WhatsAppRecentRecord[]>(WHATSAPP_RECENT_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item) =>
      item && typeof item.id === 'string' && typeof item.usedAt === 'string'
  );
}

export function recordRecentWhatsAppMessage(templateId: string): WhatsAppRecentRecord[] {
  const current = loadRecentWhatsAppMessages();
  const next: WhatsAppRecentRecord[] = [
    { id: templateId, usedAt: new Date().toISOString() },
    ...current.filter((item) => item.id !== templateId),
  ].slice(0, 8);
  safeWriteStorage(WHATSAPP_RECENT_KEY, next);
  return next;
}

const UNLOCKED_PRODUCTS_KEY = 'acervo_lider_unlocked_products_v1';

/**
 * Local visual unlock state for external-delivery products returned from checkout
 * (e.g., Waipy post-purchase redirect URL `?liberado=<productId>`).
 * Actual product content delivery remains protected externally on the checkout platform.
 */
export function loadLocallyUnlockedProductIds(): string[] {
  const data = safeReadStorage<string[]>(UNLOCKED_PRODUCTS_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter((id) => typeof id === 'string' && id.trim().length > 0);
}

export function saveLocallyUnlockedProductIds(productIds: string[]): string[] {
  const current = loadLocallyUnlockedProductIds();
  const merged = Array.from(new Set([...current, ...productIds]));
  safeWriteStorage(UNLOCKED_PRODUCTS_KEY, merged);
  return merged;
}

export function savePlannerPlan(plan: PlannerPlan): PlannerPlan {
  safeWriteStorage(PLANNER_PLAN_KEY, plan);
  return plan;
}

export function startNewPlannerCycle(currentPlan: PlannerPlan): PlannerPlan {
  const completedWeeks = currentPlan.weeks.filter((w) => w.completed).length;
  const completedExtras = currentPlan.extraMeetings.filter((e) => e.completed).length;
  const now = new Date().toISOString();

  const historyEntry = {
    cycleId: currentPlan.config.cycleId,
    cellName: currentPlan.config.cellName || 'Minha Célula',
    startedAt: currentPlan.config.createdAt,
    completedAt: now,
    completedWeeks,
    completedExtras,
  };

  const nextPlan: PlannerPlan = {
    config: {
      ...currentPlan.config,
      configured: false,
      startDate: '',
      cycleId: `ciclo-${new Date().getFullYear()}-${currentPlan.history.length + 2}`,
      createdAt: now,
    },
    weeks: createInitialPlannerWeeks('', currentPlan.config.defaultTime),
    extraMeetings: [],
    history: [historyEntry, ...currentPlan.history],
  };

  return savePlannerPlan(nextPlan);
}
