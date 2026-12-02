import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Heart,
  MessageSquareText,
  Trash2,
} from 'lucide-react';
import {
  getActivityById,
  getCategoryById,
  getReflectionById,
  getWhatsAppMessageById,
} from '../data';
import type { Activity, BonusMetadata, FavoriteKind, FavoriteRecord } from '../types/acervo';
import {
  copyTextToClipboard,
  formatReflectionForShare,
  formatWhatsAppForShare,
} from '../services/share';

interface FavoritesViewProps {
  favorites: FavoriteRecord[];
  onSelectActivity: (activity: Activity) => void;
  onSelectBonus: (bonusId: BonusMetadata['id']) => void;
  onRemoveFavorite: (id: string, kind: FavoriteKind) => void;
  onExploreHome: () => void;
}

export function FavoritesView({
  favorites,
  onSelectActivity,
  onSelectBonus,
  onRemoveFavorite,
  onExploreHome,
}: FavoritesViewProps) {
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  return (
    <div className="min-h-[75vh] bg-[#F5F3ED] pb-8">
      <section className="bg-[#102D23] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Seus Favoritos
          </h1>
          <p className="text-sm sm:text-base text-white/75 mt-1">
            Atividades, roteiros, reflexões e mensagens salvos localmente neste dispositivo para
            acesso rápido.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-4">
        {toast && (
          <div
            role="status"
            className="rounded-xl bg-[#102D23] text-white px-4 py-3 text-sm flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {favorites.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 sm:p-10 text-center border border-[#17251E]/10 space-y-4">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#E9F5EE] text-[#287A50] flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="font-display text-lg font-bold text-[#102D23]">
                Nenhum item favoritado ainda
              </h2>
              <p className="text-sm text-[#17251E]/75 leading-relaxed">
                Toque no coração em qualquer atividade, roteiro, reflexão ou mensagem para deixar
                sua próxima célula sempre à mão.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreHome}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <span>Explorar acervo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {favorites.map((fav) => {
              if (fav.kind === 'activity') {
                const activity = getActivityById(fav.id);
                if (!activity) return null;
                const category = getCategoryById(activity.categoryId);

                return (
                  <article
                    key={`${fav.kind}-${fav.id}`}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#17251E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p
                        className="text-xs font-semibold"
                        style={{ color: category?.textColor ?? '#183D30' }}
                      >
                        {category?.name ?? 'Acervo'} · {activity.duration}
                      </p>
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#102D23] mt-0.5">
                        {activity.title}
                      </h2>
                      <p className="text-sm text-[#17251E]/75 mt-1 line-clamp-2">
                        {activity.shortDescription}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectActivity(activity)}
                        className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <span>Abrir</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFavorite(fav.id, fav.kind)}
                        aria-label={`Remover ${activity.title} dos favoritos`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#17251E]/15 text-[#17251E]/60 hover:text-[#C84B3E] hover:bg-[#FCECEB] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              }

              if (fav.kind === 'reflection') {
                const reflection = getReflectionById(fav.id);
                if (!reflection) return null;

                return (
                  <article
                    key={`${fav.kind}-${fav.id}`}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-[#17251E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#6B429E] inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>
                          Reflexão de 5 min · {reflection.theme} · {reflection.reference}
                        </span>
                      </p>
                      <h2 className="font-display text-base font-bold text-[#102D23] mt-0.5">
                        {reflection.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await copyTextToClipboard(
                            formatReflectionForShare(reflection)
                          );
                          showToast(ok ? 'Reflexão copiada.' : 'Não foi possível copiar.');
                        }}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Copy className="w-4 h-4 text-[#287A50]" />
                        <span>Copiar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectBonus('reflexoes-5-min')}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Ler</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFavorite(fav.id, fav.kind)}
                        aria-label={`Remover ${reflection.title} dos favoritos`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#17251E]/15 text-[#17251E]/60 hover:text-[#C84B3E] hover:bg-[#FCECEB] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              }

              const msg = getWhatsAppMessageById(fav.id);
              if (!msg) return null;

              return (
                <article
                  key={`${fav.kind}-${fav.id}`}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#17251E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1E5AA8] inline-flex items-center gap-1.5">
                      <MessageSquareText className="w-3.5 h-3.5" />
                      <span>Mensagem WhatsApp · {msg.category}</span>
                    </p>
                    <h2 className="font-display text-base font-bold text-[#102D23] mt-0.5">
                      {msg.title}
                    </h2>
                    <p className="text-sm text-[#17251E]/75 mt-1 line-clamp-2">{msg.text}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyTextToClipboard(formatWhatsAppForShare(msg));
                        showToast(ok ? 'Mensagem copiada.' : 'Não foi possível copiar.');
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copiar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(fav.id, fav.kind)}
                      aria-label={`Remover ${msg.title} dos favoritos`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#17251E]/15 text-[#17251E]/60 hover:text-[#C84B3E] hover:bg-[#FCECEB] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
