import { Lock } from 'lucide-react';
import { STORE_PRODUCTS } from '../data';
import type { StoreProduct } from '../types/acervo';
import { ProductCover } from '../components/ProductCover';

interface StoreViewProps {
  onSelectProduct: (product: StoreProduct) => void;
}

export function StoreView({ onSelectProduct }: StoreViewProps) {
  return (
    <div className="min-h-[75vh] bg-[#F5F3ED] pb-8">
      {/* Dark Green Editorial Store Header */}
      <section className="bg-[#102D23] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <p className="text-xs font-semibold text-[#C6A36A] mb-1">
            Recursos adicionais para sua liderança
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Loja do Líder
          </h1>
          <p className="text-sm sm:text-base text-white/75 mt-1.5 max-w-2xl">
            Amplie sua biblioteca com pregações, dinâmicas por faixa etária, guias de oração e kits
            de discipulado e multiplicação.
          </p>
        </div>
      </section>

      {/* Reassuring Plano Completo Note */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
        <div className="rounded-2xl bg-[#F5E7CB] border border-[#C6A36A] px-4 py-3.5 text-sm text-[#17251E]">
          <strong className="font-display text-[#102D23]">Seu Plano Completo já está ativo:</strong>{' '}
          o acervo principal e as três Ferramentas do Líder estão liberados sem restrições. Os
          itens abaixo são materiais complementares opcionais.
        </div>

        {/* 10 Store Products Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {STORE_PRODUCTS.map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-[#17251E]/10 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <ProductCover product={product} />

                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#102D23] leading-snug">
                    {product.title}
                  </h2>
                  <p className="text-sm text-[#17251E]/80 mt-1.5 leading-relaxed">
                    {product.shortBenefit}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#17251E]/10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-xl font-extrabold text-[#102D23] tabular-nums">
                      {product.priceFormatted}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183D30]">
                    <Lock className="w-3.5 h-3.5 text-[#C6A36A]" />
                    <span>Recurso bloqueado</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Desbloquear recurso</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
