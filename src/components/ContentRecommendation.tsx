import { CheckCircle2, Clock, Lock } from 'lucide-react';
import { getActiveStoreProductById } from '../data';
import type { Activity, StoreProduct, UserPlanContext } from '../types/acervo';
import { getCommercialDisplayState } from '../services/accessControl';
import { SafeImage } from './SafeImage';

interface ContentRecommendationProps {
  activity: Activity;
  planContext: UserPlanContext;
  onSelectProduct: (product: StoreProduct) => void;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Intelligent recommendation resolver (Section 10):
 * 1. Explicit association on the activity (unless explicitly disabled)
 * 2. Identified theme / keywords fallback when recommendationEnabled is undefined
 * 3. Category preferred product when pertinent
 * 4. null (free suggestion only)
 */
export function resolveRecommendedProductId(activity: Activity): string | null {
  if (activity.recommendationEnabled === false) {
    return null;
  }

  if (activity.recommendedProductId) {
    return activity.recommendedProductId;
  }

  // Fallback only when no explicit editorial decision was persisted
  const hay = normalizeText(`${activity.title} ${activity.objective} ${activity.shortDescription}`);
  const isVulnerable =
    /(luto|dor|sofrimento|ferida|cicatriz|tristeza|ansiedade|culpa|depress|trauma|perda)/.test(hay);
  if (isVulnerable) return null;

  if (/(oracao|orar|jejum|intercess|gratidao)/.test(hay)) {
    return '30-dias-oracao-jejum';
  }
  if (/(lider|equipe|multiplic|colaborador|acolhimento|dons|servir)/.test(hay)) {
    return 'kit-multiplicacao';
  }
  if (activity.categoryId === 'biblicas' || activity.categoryId === 'roteiros-completos') {
    return 'pregacoes-prontas';
  }
  return null;
}

/**
 * Global reusable recommendation card rendered at the bottom of individual
 * activity, special meeting, and full weekly guide pages (Sections 3, 5, 11, 12).
 */
export function ContentRecommendation({
  activity,
  planContext,
  onSelectProduct,
}: ContentRecommendationProps) {
  const productId = resolveRecommendedProductId(activity);
  const product = getActiveStoreProductById(productId);
  const displayState = getCommercialDisplayState(product, planContext);

  if (!product || displayState === 'hidden') {
    return null;
  }

  const isOwned = displayState === 'owned';
  const isComingSoon = displayState === 'coming-soon';
  const recommendationCopy =
    activity.recommendedProductContext && activity.recommendedProductContext.trim().length > 0
      ? activity.recommendedProductContext
      : product.shortBenefit;

  return (
    <div className="rounded-2xl bg-[#183D30] text-white p-4 sm:p-6 border border-[#E7C98D]/30 shadow-sm">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
        {/* Vertical Book/Resource Cover */}
        <div className="w-24 sm:w-28 aspect-[3/4] rounded-xl overflow-hidden shrink-0 relative border border-white/15 bg-[#102D23] shadow-md">
          <SafeImage
            src={product.coverImage}
            alt={product.title}
            fallbackBg="#102D23"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#102D23]/90 via-[#102D23]/25 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-2 left-2 right-2">
            <p className="font-display text-[10px] font-bold text-[#E7C98D] leading-tight line-clamp-2">
              {product.title}
            </p>
          </div>
        </div>

        {/* Content & CTA */}
        <div className="flex-1 min-w-0 space-y-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-wider text-[#E7C98D]">
              {isOwned ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>ACESSO DISPONÍVEL</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>RECURSO COMPLEMENTAR</span>
                </>
              )}
            </span>

            {isComingSoon && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E7C98D]/20 border border-[#E7C98D]/45 text-[11px] font-semibold text-[#E7C98D]">
                <Clock className="w-3 h-3 shrink-0" />
                <span>Em breve</span>
              </span>
            )}
          </div>

          <h3 className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
            {product.title}
          </h3>

          <p className="text-sm text-[#DCEFE1] leading-relaxed">{recommendationCopy}</p>

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/12">
            <div className="space-y-0.5">
              {!isOwned && (
                <p className="font-display text-xl font-extrabold text-[#E7C98D] tabular-nums">
                  {product.priceFormatted}
                </p>
              )}
              <p className="text-[11px] text-[#DCEFE1]/80">
                {isOwned
                  ? 'Recurso liberado na sua conta.'
                  : 'Produto adicional · Aquisição opcional.'}
              </p>
            </div>

            {isOwned ? (
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E7C98D] hover:bg-[#DFBD7A] text-[#183D30] font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Acessar recurso</span>
              </button>
            ) : isComingSoon ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E7C98D]/35 text-[#F5E7CB] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-not-allowed whitespace-nowrap"
              >
                <Lock className="w-4 h-4 shrink-0" />
                <span>Em breve</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E7C98D] hover:bg-[#DFBD7A] text-[#183D30] font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Lock className="w-4 h-4 shrink-0" />
                <span>Desbloquear recurso</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
