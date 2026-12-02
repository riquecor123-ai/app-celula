import { CheckCircle2, Lock } from 'lucide-react';
import { getActiveStoreProductById } from '../data';
import type { StoreProduct, UserPlanContext } from '../types/acervo';
import {
  canDisplayCommercialRecommendation,
  hasStoreProductAccess,
} from '../services/accessControl';
import { ProductCover } from './ProductCover';

interface RecommendedProductCardProps {
  productId: string | null | undefined;
  contextText?: string;
  planContext: UserPlanContext;
  onSelectProduct: (product: StoreProduct) => void;
}

/**
 * Centralized commercial recommendation card (Sections 9 & 12).
 * Only renders when the product is active, published with a valid checkout URL,
 * or already owned by the user. Otherwise returns null cleanly so only the
 * free enrichment suggestion is shown.
 */
export function RecommendedProductCard({
  productId,
  contextText,
  planContext,
  onSelectProduct,
}: RecommendedProductCardProps) {
  const product = getActiveStoreProductById(productId);
  if (!canDisplayCommercialRecommendation(product, planContext)) {
    return null;
  }

  const owned = hasStoreProductAccess(planContext, product);

  return (
    <div className="bg-white rounded-xl p-4 sm:p-5 border border-[#C6A36A]/70 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      <ProductCover product={product} compact />

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#183D30]">
          {owned ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#287A50] shrink-0" />
              <span>Recurso complementar · Disponível</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
              <span>Recurso complementar</span>
            </>
          )}
        </div>

        <h3 className="font-display text-base sm:text-lg font-bold text-[#102D23] leading-snug">
          {product.title}
        </h3>
        <p className="text-sm text-[#17251E]/80 leading-relaxed">
          {contextText && contextText.trim().length > 0 ? contextText : product.shortBenefit}
        </p>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {!owned && (
            <span className="font-display text-lg font-extrabold text-[#102D23] tabular-nums">
              {product.priceFormatted}
            </span>
          )}
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            {!owned && <Lock className="w-4 h-4 shrink-0" />}
            <span>{owned ? 'Acessar recurso' : 'Desbloquear recurso'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
