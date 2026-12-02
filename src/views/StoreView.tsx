import { CheckCircle2, Lock } from 'lucide-react';
import { STORE_PRODUCTS } from '../data';
import type { StoreProduct, UserPlanContext } from '../types/acervo';
import { hasStoreProductAccess } from '../services/accessControl';
import { ProductCover } from '../components/ProductCover';

interface StoreViewProps {
  planContext: UserPlanContext;
  onSelectProduct: (product: StoreProduct) => void;
}

export function StoreView({ planContext, onSelectProduct }: StoreViewProps) {
  return (
    <div className="min-h-[75vh] bg-[#F5F3ED] pb-8">
      {/* Dark Green Editorial Store Header */}
      <section className="bg-[#102D23] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <p className="text-xs font-semibold text-[#E7C98D] mb-1">
            Amplie seu ministério com recursos complementares.
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Loja do Líder
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-1.5 max-w-2xl">
            Conheça materiais adicionais para aprofundar suas ministrações, organizar o crescimento
            da sua célula e fortalecer sua caminhada espiritual.
          </p>
        </div>
      </section>

      {/* Reassuring Plano Premium Note */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
        <div className="rounded-2xl bg-[#F5E7CB] border border-[#C6A36A] px-4 py-3.5 text-sm text-[#17251E]">
          <strong className="font-display text-[#102D23]">Seu Plano Premium já está ativo:</strong>{' '}
          todo o acervo principal, os roteiros completos, os encontros especiais e os três bônus
          estão liberados sem restrições. Os três recursos abaixo são opcionais.
        </div>

        {/* Strictly 3 Active Store Products */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {STORE_PRODUCTS.map((product) => {
            const owned = hasStoreProductAccess(planContext, product);
            return (
              <article
                key={product.id}
                className="bg-white rounded-2xl p-5 border border-[#17251E]/10 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <ProductCover product={product} />

                  <div className="space-y-1.5">
                    {product.category && (
                      <p className="text-xs font-semibold text-[#183D30]">{product.category}</p>
                    )}
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#102D23] leading-snug">
                      {product.title}
                    </h2>
                    <p className="text-sm text-[#17251E]/80 leading-relaxed">
                      {product.shortBenefit}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#17251E]/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-extrabold text-[#102D23] tabular-nums">
                      {product.priceFormatted}
                    </span>

                    {owned ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#287A50]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Disponível</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183D30]">
                        <Lock className="w-3.5 h-3.5 text-[#C6A36A]" />
                        <span>Recurso complementar</span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    {!owned && <Lock className="w-4 h-4 shrink-0" />}
                    <span>{owned ? 'Acessar recurso' : 'Desbloquear recurso'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
