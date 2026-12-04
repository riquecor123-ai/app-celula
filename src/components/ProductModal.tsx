import { Check, CheckCircle2, ExternalLink, Lock, X } from 'lucide-react';
import type { StoreProduct, UserPlanContext } from '../types/acervo';
import {
  hasStoreProductAccess,
  isStoreProductCheckoutReady,
} from '../services/accessControl';
import { ProductCover } from './ProductCover';

interface ProductModalProps {
  product: StoreProduct | null;
  planContext: UserPlanContext;
  onClose: () => void;
}

export function ProductModal({ product, planContext, onClose }: ProductModalProps) {
  if (!product) return null;

  const owned = hasStoreProductAccess(planContext, product);
  const checkoutReady = isStoreProductCheckoutReady(product);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#102D23]/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-[#102D23]/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1.5 rounded-full bg-[#17251E]/20" aria-hidden="true" />
        </div>

        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs px-5 pt-3 pb-3 border-b border-[#17251E]/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#183D30]">
            {owned ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#287A50]" />
                <span>Recurso disponível na sua conta</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-[#C6A36A]" />
                <span>{product.category ?? 'Recurso complementar · Loja do Líder'}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do recurso"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#17251E]/70 hover:text-[#17251E] hover:bg-[#F5F3ED] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="w-full sm:w-44 shrink-0">
              <ProductCover product={product} />
            </div>
            <div className="space-y-2 flex-1">
              <h2
                id="product-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#102D23] leading-snug"
              >
                {product.title}
              </h2>
              <p className="text-sm text-[#17251E]/80 leading-relaxed">
                {product.shortBenefit}
              </p>
              <div className="pt-1 flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-[#102D23] tabular-nums">
                  {product.priceFormatted}
                </span>
                <span className="text-xs text-[#17251E]/60">pagamento único</span>
              </div>
            </div>
          </div>

          <div className="bg-[#F5F3ED] rounded-xl p-4 space-y-3">
            <p className="text-sm text-[#17251E]/90 leading-relaxed">
              {product.fullDescription}
            </p>
            <ul className="space-y-2 pt-1">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#17251E]">
                  <Check className="w-4 h-4 text-[#287A50] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {owned ? (
            <div className="rounded-xl bg-[#DCEFE1] border border-[#287A50]/30 p-4 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-display font-bold text-[#102D23]">
                  <CheckCircle2 className="w-4 h-4 text-[#287A50] shrink-0" />
                  <span>Recurso disponível</span>
                </div>
                <p className="text-xs sm:text-sm text-[#17251E]/85 leading-relaxed">
                  Este recurso foi marcado como desbloqueado neste dispositivo.
                </p>
              </div>
              {product.deliveryUrl && product.deliveryUrl.trim().length > 0 ? (
                <a
                  href={product.deliveryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Acessar recurso</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <p className="text-xs text-[#52635A]">
                  Acesse seu material diretamente pelo e-mail de confirmação enviado pela Waipy.
                </p>
              )}
            </div>
          ) : checkoutReady ? (
            <a
              href={product.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>Desbloquear recurso</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <div className="rounded-xl bg-[#F5E7CB] border border-[#C6A36A] p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-[#102D23]">
                <Lock className="w-4 h-4 text-[#102D23] shrink-0" />
                <span>Disponível em breve na Loja do Líder</span>
              </div>
              <p className="text-xs sm:text-sm text-[#17251E]/85 leading-relaxed">
                Este material adicional está em fase final de preparação editorial e ainda não está
                liberado para compra. Todo o seu acervo principal e os três bônus do Plano Premium
                permanecem 100% liberados normalmente.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#17251E]/15 text-sm font-medium text-[#17251E] hover:bg-[#F5F3ED] transition-colors"
          >
            Voltar ao acervo
          </button>
        </div>
      </div>
    </div>
  );
}
