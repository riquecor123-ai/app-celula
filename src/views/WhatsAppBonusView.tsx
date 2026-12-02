import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, Heart, Share2 } from 'lucide-react';
import { WHATSAPP_MESSAGES } from '../data';
import type { FavoriteRecord, WhatsAppCategory, WhatsAppMessage } from '../types/acervo';
import { isItemFavorited } from '../services/storage';
import {
  copyTextToClipboard,
  formatWhatsAppForShare,
  shareContent,
} from '../services/share';

interface WhatsAppBonusViewProps {
  favorites: FavoriteRecord[];
  onToggleFavorite: (messageId: string) => void;
  onBack: () => void;
}

const CATEGORIES: ('Todas' | WhatsAppCategory)[] = [
  'Todas',
  'Convite',
  'Lembrete',
  'Acolhimento',
  'Aniversário',
  'Encorajamento',
];

export function WhatsAppBonusView({
  favorites,
  onToggleFavorite,
  onBack,
}: WhatsAppBonusViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | WhatsAppCategory>('Todas');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todas') return WHATSAPP_MESSAGES;
    return WHATSAPP_MESSAGES.filter((m) => m.category === selectedCategory);
  }, [selectedCategory]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2500);
  };

  const handleCopy = async (message: WhatsAppMessage) => {
    const ok = await copyTextToClipboard(formatWhatsAppForShare(message));
    showToast(ok ? 'Mensagem copiada! Agora é só colar no WhatsApp.' : 'Não foi possível copiar.');
  };

  const handleShare = async (message: WhatsAppMessage) => {
    const res = await shareContent({
      title: message.title,
      text: formatWhatsAppForShare(message),
    });
    if (res === 'copied') showToast('Mensagem copiada para enviar no WhatsApp.');
  };

  return (
    <div className="min-h-screen bg-[#F5F3ED] pb-8">
      <section className="bg-[#1E5AA8] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao início</span>
          </button>

          <p className="text-xs font-semibold text-[#F5E7CB]">
            Bônus 03 · Liberado no Plano Completo
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            +100 Mensagens Prontas para WhatsApp da Célula
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-1.5 max-w-2xl">
            Convites, lembretes, mensagens de acolhimento, aniversários e encorajamento. Copie,
            ajuste os campos entre colchetes e envie em segundos.
          </p>
          <p className="text-xs font-semibold text-white/90 mt-2.5 tabular-nums">
            {WHATSAPP_MESSAGES.length} mensagens disponíveis
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#102D23] text-white'
                    : 'bg-white text-[#17251E]/80 border border-[#17251E]/12 hover:bg-[#EAE6DC]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {toast && (
          <div
            role="status"
            className="rounded-xl bg-[#102D23] text-white px-4 py-3 text-sm flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <div className="space-y-4">
          {filtered.map((msg) => {
            const saved = isItemFavorited(favorites, msg.id, 'whatsapp');
            return (
              <article
                key={msg.id}
                className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1E5AA8]">
                      {msg.category} · {msg.whenToSend}
                    </p>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#102D23] mt-0.5">
                      {msg.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(msg.id)}
                    aria-label={saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                    aria-pressed={saved}
                    className={`min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl transition-colors shrink-0 ${
                      saved
                        ? 'text-[#287A50] bg-[#E9F5EE]'
                        : 'text-[#17251E]/45 hover:text-[#102D23] hover:bg-[#F5F3ED]'
                    }`}
                  >
                    <Heart className="w-5 h-5" fill={saved ? '#287A50' : 'none'} />
                  </button>
                </div>

                <div className="bg-[#E9F5EE]/70 rounded-xl p-4 border border-[#287A50]/15">
                  <p className="text-sm sm:text-[15px] text-[#17251E] leading-relaxed whitespace-pre-line">
                    {msg.text}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg)}
                    className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copiar mensagem</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(msg)}
                    className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4 text-[#287A50]" />
                    <span>Compartilhar</span>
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
