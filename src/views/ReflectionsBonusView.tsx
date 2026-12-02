import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Heart,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { BIBLICAL_REFLECTIONS, getActiveStoreProductById, getReflectionById } from '../data';
import type {
  BiblicalReflection,
  FavoriteRecord,
  StoreProduct,
  UserPlanContext,
} from '../types/acervo';
import { isItemFavorited } from '../services/storage';
import { hasStoreProductAccess } from '../services/accessControl';
import { copyTextToClipboard, formatReflectionForShare } from '../services/share';

interface ReflectionsBonusViewProps {
  favorites: FavoriteRecord[];
  planContext: UserPlanContext;
  onToggleFavorite: (reflectionId: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onBack: () => void;
  backLabel?: string;
  initialSearch?: string;
  initialReflectionId?: string | null;
  contextLabel?: string;
}

interface ThemeStyle {
  bg: string;
  text: string;
}

const OFFICIAL_THEMES = [
  'Fé e confiança',
  'Identidade em Cristo',
  'Oração e intimidade com Deus',
  'Esperança e perseverança',
  'Propósito e chamado',
  'Amor e relacionamentos',
  'Perdão e graça',
  'Sabedoria e decisões',
  'Gratidão e contentamento',
  'Caráter cristão',
  'Serviço e liderança',
  'Renovação espiritual',
] as const;

const THEME_STYLES: Record<string, ThemeStyle> = {
  'Fé e confiança': { bg: '#DCECFB', text: '#19548B' },
  'Identidade em Cristo': { bg: '#E8DFF7', text: '#614090' },
  'Oração e intimidade com Deus': { bg: '#D5EBE8', text: '#17635D' },
  'Esperança e perseverança': { bg: '#F9EDBD', text: '#80600F' },
  'Propósito e chamado': { bg: '#DCEFE1', text: '#22623C' },
  'Amor e relacionamentos': { bg: '#F8DFE7', text: '#A13B61' },
  'Perdão e graça': { bg: '#F9DDD5', text: '#9C4933' },
  'Sabedoria e decisões': { bg: '#DFE4F8', text: '#414F94' },
  'Gratidão e contentamento': { bg: '#FCE7CB', text: '#95500F' },
  'Caráter cristão': { bg: '#E8DFF7', text: '#614090' },
  'Serviço e liderança': { bg: '#DCEFE1', text: '#22623C' },
  'Renovação espiritual': { bg: '#D5EBE8', text: '#17635D' },
  // Legacy MVP themes mapped to harmonious tones
  Paz: { bg: '#D5EBE8', text: '#17635D' },
  Fé: { bg: '#DCECFB', text: '#19548B' },
  Relacionamentos: { bg: '#F8DFE7', text: '#A13B61' },
  Gratidão: { bg: '#FCE7CB', text: '#95500F' },
  Propósito: { bg: '#DCEFE1', text: '#22623C' },
};

const LEGACY_THEME_FILTER_MAP: Record<string, string> = {
  Paz: 'Oração e intimidade com Deus',
  Fé: 'Fé e confiança',
  Relacionamentos: 'Amor e relacionamentos',
  Gratidão: 'Gratidão e contentamento',
  Propósito: 'Propósito e chamado',
};

const RECOMMENDED_STORE_PRODUCT_IDS = [
  'pregacoes-prontas',
  '30-dias-oracao-jejum',
] as const;

function getThemeStyle(theme: string): ThemeStyle {
  return THEME_STYLES[theme] ?? { bg: '#F5E7CB', text: '#183D30' };
}

function matchesThemeFilter(reflectionTheme: string, selectedTheme: string): boolean {
  if (selectedTheme === 'Todos') return true;
  if (reflectionTheme === selectedTheme) return true;
  return LEGACY_THEME_FILTER_MAP[reflectionTheme] === selectedTheme;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function ReflectionsBonusView({
  favorites,
  planContext,
  onToggleFavorite,
  onSelectProduct,
  onBack,
  backLabel = 'Voltar ao início',
  initialSearch = '',
  initialReflectionId = null,
  contextLabel,
}: ReflectionsBonusViewProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [activeReflectionId, setActiveReflectionId] = useState<string | null>(initialReflectionId);
  const [openedDirectly, setOpenedDirectly] = useState<boolean>(Boolean(initialReflectionId));
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (initialReflectionId) {
      setActiveReflectionId(initialReflectionId);
      setOpenedDirectly(true);
    }
  }, [initialReflectionId]);

  const activeReflection = useMemo(
    () => (activeReflectionId ? getReflectionById(activeReflectionId) ?? null : null),
    [activeReflectionId]
  );

  const recommendedProducts = useMemo(() => {
    return RECOMMENDED_STORE_PRODUCT_IDS.map((id) => getActiveStoreProductById(id)).filter(
      (p): p is StoreProduct => Boolean(p)
    );
  }, []);

  const filtered = useMemo(() => {
    const base = BIBLICAL_REFLECTIONS.filter((r) => matchesThemeFilter(r.theme, selectedTheme));

    const q = normalizeText(searchQuery.trim());
    if (!q) return base;

    const words = q.split(/\s+/).filter((w) => w.length >= 2);
    if (words.length === 0) return base;

    return base.filter((r) => {
      const hay = normalizeText(
        `${r.title} ${r.theme} ${r.reference} ${r.verseText ?? ''} ${(r.keywords ?? []).join(' ')} ${r.message.join(' ')}`
      );
      return words.every((word) => hay.includes(word));
    });
  }, [selectedTheme, searchQuery]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2500);
  };

  const handleCopy = async (reflection: BiblicalReflection) => {
    const ok = await copyTextToClipboard(formatReflectionForShare(reflection));
    showToast(ok ? 'Palavra copiada com sucesso.' : 'Não foi possível copiar.');
  };

  const handleOpenReflection = (reflectionId: string) => {
    setActiveReflectionId(reflectionId);
    setOpenedDirectly(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleCloseReflection = () => {
    if (openedDirectly) {
      onBack();
      return;
    }
    setActiveReflectionId(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Individual Reflection Reading View
  if (activeReflection) {
    const saved = isItemFavorited(favorites, activeReflection.id, 'reflection');
    const style = getThemeStyle(activeReflection.theme);

    return (
      <div className="min-h-screen bg-[#F5F3ED] pb-10">
        <div className="bg-[#183D30] text-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCloseReflection}
              className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{openedDirectly ? backLabel : 'Voltar às reflexões'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(activeReflection.id)}
              aria-label={saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
              aria-pressed={saved}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                saved
                  ? 'bg-[#287A50] text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? '#FFFFFF' : 'none'} />
              <span>{saved ? 'Favoritada' : 'Favoritar'}</span>
            </button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-[#183D30] text-white px-4 py-3 text-sm flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          <article className="bg-white rounded-2xl p-5 sm:p-8 border border-[#17251E]/10 space-y-6">
            {/* 1. Título e metadados */}
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{ backgroundColor: style.bg, color: style.text }}
                >
                  {activeReflection.theme}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#52635A]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activeReflection.duration}</span>
                </span>
                {typeof activeReflection.editorialNumber === 'number' && (
                  <span className="text-xs font-medium text-[#52635A] tabular-nums">
                    · #{String(activeReflection.editorialNumber).padStart(3, '0')}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17251E] leading-tight">
                {activeReflection.title}
              </h1>
            </header>

            {/* 2. Referência bíblica */}
            <section className="rounded-xl bg-[#F5F3ED] border border-[#C6A36A]/35 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#183D30]">
                <BookOpen className="w-4 h-4 text-[#C6A36A] shrink-0" />
                <span>Referência bíblica</span>
              </div>
              <p className="font-display text-base sm:text-lg font-bold text-[#183D30]">
                {activeReflection.reference}
              </p>
              {activeReflection.verseText && activeReflection.verseText.trim().length > 0 ? (
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#17251E]/90 italic">
                  “{activeReflection.verseText}”
                </p>
              ) : (
                <p className="text-xs text-[#52635A]">
                  Leia a passagem na sua Bíblia antes de ministrar a mensagem abaixo.
                </p>
              )}
            </section>

            {/* 3. Mensagem desenvolvida */}
            <section className="space-y-3.5">
              <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#52635A]">
                Mensagem
              </h2>
              <div className="space-y-3.5 text-[15px] sm:text-base text-[#17251E] leading-relaxed">
                {activeReflection.message.map((paragraph, idx) => (
                  <p key={`${activeReflection.id}-p-${idx}`}>{paragraph}</p>
                ))}
              </div>
            </section>

            {/* 4. Aplicação prática */}
            <section className="rounded-xl bg-[#DCEFE1]/55 border border-[#287A50]/20 p-4 sm:p-5 space-y-1.5">
              <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#183D30]">
                Aplicação prática
              </h2>
              <p className="text-sm sm:text-[15px] text-[#17251E] leading-relaxed">
                {activeReflection.practicalApplication}
              </p>
            </section>

            {/* 5. Pergunta para reflexão */}
            {activeReflection.reflectionQuestion && (
              <section className="rounded-xl bg-[#F5E7CB]/55 border border-[#C6A36A]/35 p-4 sm:p-5 space-y-1.5">
                <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#183D30] inline-flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#95500F]" />
                  <span>Pergunta para reflexão</span>
                </h2>
                <p className="text-sm sm:text-[15px] font-medium text-[#17251E] leading-relaxed">
                  {activeReflection.reflectionQuestion}
                </p>
              </section>
            )}

            {/* 6. Oração final */}
            <section className="rounded-xl bg-[#F5F3ED] border border-[#17251E]/10 p-4 sm:p-5 space-y-1.5">
              <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#183D30]">
                Oração final
              </h2>
              <p className="text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed">
                {activeReflection.shortPrayer}
              </p>
            </section>

            {/* Actions */}
            <div className="pt-3 border-t border-[#17251E]/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleFavorite(activeReflection.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                  saved
                    ? 'bg-[#DCEFE1] text-[#183D30]'
                    : 'bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E]'
                }`}
              >
                <Heart className="w-4 h-4 text-[#287A50]" fill={saved ? '#287A50' : 'none'} />
                <span>{saved ? 'Salva nos favoritos' : 'Salvar nos favoritos'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy(activeReflection)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-display font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Copy className="w-4 h-4" />
                <span>Copiar palavra</span>
              </button>
            </div>
          </article>

          {openedDirectly && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setOpenedDirectly(false);
                  setActiveReflectionId(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#183D30] hover:bg-white/70 transition-colors"
              >
                Ver todas as {BIBLICAL_REFLECTIONS.length} reflexões de 5 minutos
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Library List View
  return (
    <div className="min-h-screen bg-[#F5F3ED] pb-10">
      {/* Hero Banner */}
      <section className="relative bg-[#183D30] text-white overflow-hidden">
        <img
          src="/src/assets/images/estudo_biblico_grupo_1796237173665.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5E7CB]">
            <BookOpen className="w-3.5 h-3.5 text-[#C6A36A]" />
            <span>Bônus 02 · Liberado no Plano Premium</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
            Palavras e Reflexões de 5 Minutos
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-1.5 max-w-2xl">
            Uma palavra pronta para cada momento da sua célula.
          </p>
          <p className="text-xs font-semibold text-[#F5E7CB] mt-3 tabular-nums">
            {BIBLICAL_REFLECTIONS.length} reflexões disponíveis · 12 temas bíblicos
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {contextLabel && (
          <div className="rounded-xl bg-[#F5E7CB]/60 border border-[#C6A36A]/40 px-4 py-3 text-xs sm:text-sm text-[#183D30]">
            Buscando reflexões complementares para <strong>{contextLabel}</strong>.
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#52635A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por título, tema, palavra-chave ou referência bíblica..."
            aria-label="Pesquisar reflexões bíblicas"
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-white border border-[#17251E]/12 text-sm text-[#17251E] placeholder:text-[#52635A]/70 focus:outline-none focus:ring-2 focus:ring-[#287A50]/35"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#52635A] hover:bg-[#F5F3ED]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Thematic Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedTheme('Todos')}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedTheme === 'Todos'
                ? 'bg-[#183D30] text-white'
                : 'bg-white text-[#17251E]/80 border border-[#17251E]/12 hover:bg-[#EAE6DC]'
            }`}
          >
            Todos ({BIBLICAL_REFLECTIONS.length})
          </button>

          {OFFICIAL_THEMES.map((theme) => {
            const active = selectedTheme === theme;
            const style = getThemeStyle(theme);
            return (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                style={
                  active
                    ? { backgroundColor: '#183D30', color: '#FFFFFF' }
                    : { backgroundColor: style.bg, color: style.text }
                }
                className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {theme}
              </button>
            );
          })}
        </div>

        {/* Result Count */}
        <div className="flex items-center justify-between text-xs text-[#52635A]">
          <span className="tabular-nums">
            Exibindo <strong>{filtered.length}</strong> de {BIBLICAL_REFLECTIONS.length} reflexões
          </span>
          {(selectedTheme !== 'Todos' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={() => {
                setSelectedTheme('Todos');
                setSearchQuery('');
              }}
              className="font-semibold text-[#287A50] hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-6 border border-[#17251E]/10 text-center space-y-3">
            <p className="font-display text-sm font-bold text-[#17251E]">
              Nenhuma reflexão encontrada para essa busca.
            </p>
            <p className="text-xs sm:text-sm text-[#52635A]">
              Você pode limpar os filtros para explorar todas as reflexões disponíveis ou buscar
              outro tema ou passagem bíblica.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTheme('Todos');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold"
            >
              Ver todas as reflexões
            </button>
          </div>
        )}

        {/* Compact Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((reflection) => {
            const saved = isItemFavorited(favorites, reflection.id, 'reflection');
            const style = getThemeStyle(reflection.theme);

            return (
              <article
                key={reflection.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#17251E]/10 hover:border-[#287A50]/40 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold leading-5"
                      style={{ backgroundColor: style.bg, color: style.text }}
                    >
                      {reflection.theme}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(reflection.id);
                      }}
                      aria-label={saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                      aria-pressed={saved}
                      className={`min-h-[38px] min-w-[38px] -mr-1.5 -mt-1.5 flex items-center justify-center rounded-xl transition-colors shrink-0 ${
                        saved
                          ? 'text-[#287A50] bg-[#DCEFE1]'
                          : 'text-[#52635A]/60 hover:text-[#183D30] hover:bg-[#F5F3ED]'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={saved ? '#287A50' : 'none'} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenReflection(reflection.id)}
                    className="text-left w-full group focus:outline-none"
                  >
                    <h2 className="font-display text-base font-bold text-[#17251E] group-hover:text-[#287A50] transition-colors leading-snug">
                      {reflection.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-[#52635A]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#183D30]">
                        <BookOpen className="w-3.5 h-3.5 text-[#C6A36A]" />
                        <span>{reflection.reference}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{reflection.duration}</span>
                      </span>
                    </div>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#17251E]/8 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleOpenReflection(reflection.id)}
                    className="text-xs font-display font-bold text-[#287A50] hover:text-[#183D30] inline-flex items-center gap-1 transition-colors py-1"
                  >
                    <span>Ler palavra</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Discrete Store Integration at Bottom of Library */}
        {recommendedProducts.length > 0 && (
          <section className="pt-4">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#C6A36A]/30 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#95500F] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A36A]" />
                  <span>Loja do Líder · Recursos complementares</span>
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#183D30]">
                  Quer ampliar seu repertório de mensagens?
                </h2>
                <p className="text-xs sm:text-sm text-[#52635A]">
                  Todas as {BIBLICAL_REFLECTIONS.length} reflexões de 5 minutos já estão liberadas
                  no seu Plano Premium. Se desejar aprofundar ainda mais seus estudos, conheça
                  estes materiais opcionais:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {recommendedProducts.map((product) => {
                  const owned = hasStoreProductAccess(planContext, product);
                  return (
                    <article
                      key={product.id}
                      className="rounded-xl border border-[#17251E]/10 bg-[#F5F3ED]/50 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-28 w-full overflow-hidden relative bg-[#183D30]">
                          <img
                            src={product.coverImage}
                            alt={product.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-3.5 space-y-1.5">
                          <h3 className="font-display text-sm font-bold text-[#17251E] leading-snug">
                            {product.title}
                          </h3>
                          <p className="text-xs text-[#52635A] line-clamp-2 leading-relaxed">
                            {product.shortBenefit}
                          </p>
                        </div>
                      </div>

                      <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-extrabold text-[#183D30] tabular-nums">
                          {product.priceFormatted}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#287A50] hover:bg-[#216642] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          {owned ? 'Acessar recurso' : 'Ver detalhes'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
