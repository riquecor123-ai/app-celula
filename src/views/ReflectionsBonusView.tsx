import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, Copy, Heart, Share2 } from 'lucide-react';
import { BIBLICAL_REFLECTIONS } from '../data';
import type { BiblicalReflection, FavoriteRecord } from '../types/acervo';
import { isItemFavorited } from '../services/storage';
import {
  copyTextToClipboard,
  formatReflectionForShare,
  shareContent,
} from '../services/share';

interface ReflectionsBonusViewProps {
  favorites: FavoriteRecord[];
  onToggleFavorite: (reflectionId: string) => void;
  onBack: () => void;
}

export function ReflectionsBonusView({
  favorites,
  onToggleFavorite,
  onBack,
}: ReflectionsBonusViewProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>('Todos');
  const [toast, setToast] = useState<string | null>(null);

  const themes = useMemo(() => {
    const unique = Array.from(new Set(BIBLICAL_REFLECTIONS.map((r) => r.theme)));
    return ['Todos', ...unique];
  }, []);

  const filtered = useMemo(() => {
    if (selectedTheme === 'Todos') return BIBLICAL_REFLECTIONS;
    return BIBLICAL_REFLECTIONS.filter((r) => r.theme === selectedTheme);
  }, [selectedTheme]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2500);
  };

  const handleCopy = async (reflection: BiblicalReflection) => {
    const ok = await copyTextToClipboard(formatReflectionForShare(reflection));
    showToast(ok ? 'Reflexão copiada.' : 'Não foi possível copiar.');
  };

  const handleShare = async (reflection: BiblicalReflection) => {
    const res = await shareContent({
      title: reflection.title,
      text: formatReflectionForShare(reflection),
    });
    if (res === 'copied') showToast('Reflexão copiada para compartilhar.');
  };

  return (
    <div className="min-h-screen bg-[#F5F3ED] pb-8">
      <section className="bg-[#6B429E] text-white">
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
            Bônus 02 · Liberado no Plano Completo
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            +100 Palavras e Reflexões Bíblicas de 5 Minutos
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-1.5 max-w-2xl">
            Mensagens curtas e objetivas para abrir encontros, ministrar em visitas ou enviar uma
            palavra de fé ao grupo.
          </p>
          <p className="text-xs font-semibold text-white/90 mt-2.5 tabular-nums">
            {BIBLICAL_REFLECTIONS.length} reflexões disponíveis
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Theme Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {themes.map((theme) => {
            const active = selectedTheme === theme;
            return (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#102D23] text-white'
                    : 'bg-white text-[#17251E]/80 border border-[#17251E]/12 hover:bg-[#EAE6DC]'
                }`}
              >
                {theme}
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
          {filtered.map((reflection) => {
            const saved = isItemFavorited(favorites, reflection.id, 'reflection');
            return (
              <article
                key={reflection.id}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-[#17251E]/10 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#6B429E]">
                      {reflection.theme} · {reflection.duration} · {reflection.reference}
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#102D23] mt-1 leading-snug">
                      {reflection.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(reflection.id)}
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

                {/* Scripture Block */}
                <div className="bg-[#183D30] text-white rounded-xl p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C6A36A] mb-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{reflection.reference}</span>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-white">
                    “{reflection.verseText}”
                  </p>
                </div>

                {/* Reflection Message */}
                <div className="space-y-2.5 text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed">
                  {reflection.message.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                {/* Practical Application & Prayer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#E9F5EE] rounded-xl p-4">
                    <p className="font-display text-xs font-bold text-[#102D23] mb-1">
                      Aplicação prática
                    </p>
                    <p className="text-sm text-[#17251E]/90 leading-relaxed">
                      {reflection.practicalApplication}
                    </p>
                  </div>
                  <div className="bg-[#F5F3ED] rounded-xl p-4">
                    <p className="font-display text-xs font-bold text-[#102D23] mb-1">
                      Oração breve
                    </p>
                    <p className="text-sm text-[#17251E]/90 leading-relaxed">
                      {reflection.shortPrayer}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-[#17251E]/10 flex flex-wrap gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => handleCopy(reflection)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Copy className="w-4 h-4 text-[#287A50]" />
                    <span>Copiar reflexão</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(reflection)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4" />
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
