export type CategoryId =
  | 'quebra-gelos'
  | 'integracao'
  | 'descontracao'
  | 'biblicas'
  | 'fe-e-proposito'
  | 'reflexao'
  | 'comunhao'
  | 'jogos-e-desafios'
  | 'encontros-especiais'
  | 'roteiros-completos';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  plannedCount: number;
  colorName: string;
  accentColor: string;
  softBgColor: string;
  textColor: string;
  iconName:
    | 'MessageCircle'
    | 'Users'
    | 'Smile'
    | 'BookOpen'
    | 'Compass'
    | 'Lightbulb'
    | 'HeartHandshake'
    | 'Gamepad2'
    | 'CalendarHeart'
    | 'ClipboardList';
  image: string;
}

export interface BiblicalConnection {
  reference: string;
  verseText: string;
  explanation: string;
}

export interface MeetingStage {
  stageName: string;
  duration: string;
  instructions: string;
}

export interface Activity {
  id: string;
  slug: string;
  categoryId: CategoryId;
  title: string;
  shortDescription: string;
  image?: string;
  duration: string;
  participants: string;
  objective: string;
  materials: string[];
  steps: string[];
  meetingStages?: MeetingStage[];
  biblicalConnection: BiblicalConnection;
  reflectionQuestions: string[];
  practicalApplication: string;
  leaderTip: string;
  freeEnrichmentTip: string;
  recommendedProductId: string | null;
  recommendedProductContext?: string;
  recommendationEnabled?: boolean;
  published: boolean;
}

export interface BonusMetadata {
  id: 'planejador-anual' | 'reflexoes-5-min' | 'mensagens-whatsapp';
  numberLabel: string;
  title: string;
  shortDescription: string;
  image: string;
  accentColor: string;
}

export interface BiblicalReflection {
  id: string;
  editorialNumber?: number;
  theme: string;
  title: string;
  duration: string;
  reference: string;
  verseText?: string;
  message: string[];
  practicalApplication: string;
  reflectionQuestion?: string;
  shortPrayer: string;
  keywords?: string[];
  published?: boolean;
  relatedRoteiroIds?: string[];
}

export type WhatsAppCategory =
  | 'Convites para células'
  | 'Lembretes de encontros'
  | 'Boas-vindas e visitantes'
  | 'Agradecimentos pós-célula'
  | 'Bom dia e início da semana'
  | 'Fé e encorajamento'
  | 'Oração e intercessão'
  | 'Aniversários e celebrações'
  | 'Cuidado e acompanhamento'
  | 'Comunhão e engajamento'
  | 'Encontros especiais'
  | 'Liderança e organização'
  // Legacy MVP categories preserved for existing 5 messages
  | 'Convite'
  | 'Lembrete'
  | 'Acolhimento'
  | 'Aniversário'
  | 'Encorajamento';

export interface WhatsAppMessage {
  id: string;
  editorialNumber?: number;
  category: WhatsAppCategory;
  title: string;
  whenToSend: string;
  text: string;
  fields?: string[];
  keywords?: string[];
  published?: boolean;
  relatedRoteiroIds?: string[];
  relatedSpecialIds?: string[];
}

export interface WhatsAppRecentRecord {
  id: string;
  usedAt: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  title: string;
  category?: string;
  shortBenefit: string;
  fullDescription: string;
  highlights: string[];
  priceFormatted: string;
  priceCents: number;
  active: boolean;
  status: 'draft' | 'published' | 'archived';
  checkoutUrl: string;
  deliveryUrl?: string;
  coverImage: string;
  coverAccent: string;
  coverBadgeLabel: string;
  relatedThemes?: string[];
}

export type PlannerWeekStatus = 'planejado' | 'realizado' | 'reagendado';

export interface PlannerChecklistState {
  materiais: boolean;
  passagem: boolean;
  palavra: boolean;
  dinamica: boolean;
  ambiente: boolean;
  convite: boolean;
}

export interface PlannerCommunicationChecklist {
  convitePreparado: boolean;
  lembretePreparado: boolean;
  materiaisComunicados: boolean;
  agradecimentoPreparado: boolean;
  desafioCompartilhado: boolean;
}

export interface PlannerConfig {
  configured: boolean;
  cellName: string;
  startDate: string; // YYYY-MM-DD or ''
  weekday: string; // e.g. 'Quarta-feira'
  defaultTime: string; // e.g. '20:00' or ''
  defaultLocation?: string;
  cycleId: string;
  createdAt: string;
}

export interface PlannerWeekEntry {
  weekNumber: number;
  date: string;
  time?: string;
  location?: string;
  theme: string;
  activityTitle: string;
  activityId: string;
  originalActivityId: string;
  complementaryActivityId?: string | null;
  status: PlannerWeekStatus;
  completed: boolean;
  completedAt?: string | null;
  notes: string;
  checklist: PlannerChecklistState;
  communicationChecklist?: PlannerCommunicationChecklist;
  updatedAt?: string;
}

export interface PlannerExtraMeeting {
  id: string;
  specialActivityId: string;
  cycleNumber: number;
  date: string;
  time: string;
  location?: string;
  status: PlannerWeekStatus;
  completed: boolean;
  completedAt?: string | null;
  notes: string;
}

export interface PlannerCycleHistory {
  cycleId: string;
  cellName: string;
  startedAt: string;
  completedAt: string;
  completedWeeks: number;
  completedExtras: number;
}

export interface PlannerPlan {
  config: PlannerConfig;
  weeks: PlannerWeekEntry[];
  extraMeetings: PlannerExtraMeeting[];
  history: PlannerCycleHistory[];
}

export interface WhatsAppInviteDraft {
  cellName?: string;
  weekNumber?: number;
  date?: string;
  weekday?: string;
  time?: string;
  location?: string;
  theme?: string;
  reference?: string;
  material?: string;
  challenge?: string;
  eventName?: string;
  suggestedMessageIds?: string[];
  initialMessageId?: string;
  actionLabel?: string;
}

export type FavoriteKind = 'activity' | 'reflection' | 'whatsapp';

export interface FavoriteRecord {
  id: string;
  kind: FavoriteKind;
  savedAt: string;
}

export interface UserPlanContext {
  planId: 'plano-completo';
  planName: string;
  authenticated: boolean;
  /** Prepared for future Supabase Auth user UUID */
  userId: string | null;
  /** Server-verified entitlement slugs populated after future checkout integration */
  verifiedProductIds: string[];
}
