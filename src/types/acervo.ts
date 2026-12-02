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
  theme: string;
  title: string;
  duration: string;
  reference: string;
  verseText: string;
  message: string[];
  practicalApplication: string;
  shortPrayer: string;
}

export type WhatsAppCategory =
  | 'Convite'
  | 'Lembrete'
  | 'Acolhimento'
  | 'Aniversário'
  | 'Encorajamento';

export interface WhatsAppMessage {
  id: string;
  category: WhatsAppCategory;
  title: string;
  whenToSend: string;
  text: string;
}

export interface StoreProduct {
  id: string;
  slug: string;
  title: string;
  shortBenefit: string;
  fullDescription: string;
  highlights: string[];
  priceFormatted: string;
  priceCents: number;
  status: 'draft' | 'published';
  checkoutUrl: string;
  coverImage: string;
  coverAccent: string;
  coverBadgeLabel: string;
}

export interface PlannerWeekEntry {
  weekNumber: number;
  date: string;
  theme: string;
  activityTitle: string;
  activityId?: string;
  notes: string;
  completed: boolean;
  updatedAt?: string;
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
