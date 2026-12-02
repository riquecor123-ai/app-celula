import { Lock } from 'lucide-react';
import type { StoreProduct } from '../types/acervo';
import { SafeImage } from './SafeImage';

interface ProductCoverProps {
  product: StoreProduct;
  compact?: boolean;
}

export function ProductCover({ product, compact = false }: ProductCoverProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#102D23]/15 select-none shrink-0 ${
        compact ? 'w-24 h-32 sm:w-28 sm:h-36' : 'w-full aspect-[4/3]'
      }`}
      style={{ backgroundColor: product.coverAccent }}
    >
      <SafeImage
        src={product.coverImage}
        alt={`Capa ilustrativa de ${product.title}`}
        fallbackBg={product.coverAccent}
        fallbackTitle={product.title}
        className="w-full h-full object-cover opacity-35 mix-blend-luminosity"
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: product.coverAccent,
          opacity: 0.72,
        }}
      />
      <div className="absolute inset-2 rounded-lg border border-[#C6A36A]/55 p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-medium text-[#F5E7CB] truncate">
            {product.coverBadgeLabel}
          </span>
          <span
            className="flex h-5 w-5 items-center justify-center rounded-md bg-[#102D23]/75 text-[#C6A36A] shrink-0"
            aria-label="Recurso adicional bloqueado"
          >
            <Lock className="w-3 h-3" />
          </span>
        </div>

        <div>
          <p
            className={`font-display font-bold text-white leading-tight ${
              compact ? 'text-[11px] line-clamp-3' : 'text-sm sm:text-base line-clamp-3'
            }`}
          >
            {product.title}
          </p>
          {!compact && (
            <div className="mt-2 pt-1.5 border-t border-[#C6A36A]/35 flex items-center justify-between">
              <span className="text-[11px] text-[#F5E7CB]/90">Acervo do Líder</span>
              <span className="font-display text-xs font-bold text-[#F5E7CB] tabular-nums">
                {product.priceFormatted}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
