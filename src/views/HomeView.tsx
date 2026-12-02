import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Lock,
  MessageSquareText,
  Search,
  X,
} from 'lucide-react';
import {
  ACTIVITIES,
  BIBLICAL_REFLECTIONS,
  BONUSES,
  CATEGORIES,
  STORE_PRODUCTS,
  WHATSAPP_MESSAGES,
  getCategoryById,
  getPublishedCountForCategory,
} from '../data';
import type {
  Activity,
  BiblicalReflection,
  BonusMetadata,
  Category,
  StoreProduct,
  WhatsAppMessage,
} from '../types/acervo';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProductCover } from '../components/ProductCover';
import { SafeImage } from '../components/SafeImage';

interface HomeViewProps {
  onSelectCategory: (category: Category) => void;
  onSelectActivity: (activity: Activity) => void;
  onSelectBonus: (bonusId: BonusMetadata['id']) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onOpenStoreTab: () => void;
}

type SearchMatch =
  | { kind: 'activity'; item: Activity; categoryName: string }
  | { kind: 'reflection'; item: BiblicalReflection }
  | { kind: 'whatsapp'; item: WhatsAppMessage };

export function HomeView({
  onSelectCategory,
  onSelectActivity,
  onSelectBonus,
  onSelectProduct,
  onOpenStoreTab,
}: HomeViewProps) {
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo<SearchMatch[]>(() => {
    if (!normalizedQuery) return [];
    const results: SearchMatch[] = [];

    for (const activity of ACTIVITIES) {
      const cat = getCategoryById(activity.categoryId);
      const haystack = [
        activity.title,
        activity.shortDescription,
        activity.objective,
        activity.biblicalConnection.reference,
        cat?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (haystack.includes(normalizedQuery)) {
        results.push({
          kind: 'activity',
          item: activity,
          categoryName: cat?.shortName ?? 'Acervo',
        });
      }
    }

    for (const ref of BIBLICAL_REFLECTIONS) {
      const haystack = [ref.title, ref.theme, ref.reference, ref.verseText]
        .join(' ')
        .toLowerCase();
      if (haystack.includes(normalizedQuery)) {
        results.push({ kind: 'reflection', item: ref });
      }
    }

    for (const msg of WHATSAPP_MESSAGES) {
      const haystack = [msg.title, msg.category, msg.text].join(' ').toLowerCase();
      if (haystack.includes(normalizedQuery)) {
        results.push({ kind: 'whatsapp', item: msg });
      }
    }

    return results.slice(0, 10);
  }, [normalizedQuery]);

  const featuredProducts = STORE_PRODUCTS.slice(0, 4);

  return (
    <div className="space-y-0">
      {/* HERO BAND — Dark Forest Green (#102D23) with compact illustrative banner */}
      <section className="bg-[#102D23] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-6 sm:py-8">
          <div className="relative overflow-hidden rounded-2xl bg-[#183D30] border border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              {/* Compact Illustrative Image */}
              <div className="relative h-44 sm:h-52 md:h-auto md:col-span-5 md:order-2">
                <SafeImage
                  src="/src/assets/images/hero_celula_banner_1796237173452.jpg"
                  alt="Pequeno grupo cristão reunido em comunhão com Bíblias abertas na sala"
                  fallbackBg="#183D30"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#102D23]/75 via-[#102D23]/15 to-transparent md:bg-gradient-to-r md:from-[#183D30] md:via-[#183D30]/20 md:to-transparent"
                  aria-hidden="true"
                />
              </div>

              {/* Copy + Search */}
              <div className="p-5 sm:p-7 md:col-span-7 md:order-1 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#F5E7CB] tracking-wide mb-2">
                  +365 Atividades e Roteiros para Células · Plano Premium
                </p>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.25rem] font-extrabold text-white leading-tight [text-wrap:balance]">
                  Sua próxima célula começa aqui.
                </h1>
                <p className="mt-2 font-display text-base sm:text-lg font-semibold text-[#C6A36A] tracking-tight">
                  Escolha. Abra. Aplique.
                </p>

                {/* Functional Search Bar */}
                <div className="mt-5 relative">
                  <label htmlFor="acervo-search" className="sr-only">
                    Buscar atividades, roteiros, temas bíblicos ou mensagens
                  </label>
                  <Search
                    className="w-4 h-4 text-[#17251E]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="acervo-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar quebra-gelo, roteiro, versículo ou tema..."
                    className="w-full min-h-[48px] pl-10 pr-11 py-3 rounded-xl bg-white text-[#17251E] placeholder:text-[#17251E]/50 text-sm sm:text-base border border-white/20 focus:outline-none focus:ring-2 focus:ring-[#C6A36A]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpar busca"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#17251E]/60 hover:text-[#17251E] hover:bg-[#F5F3ED]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Live Search Results Panel */}
          {normalizedQuery && (
            <div className="mt-3 rounded-2xl bg-white text-[#17251E] border border-[#102D23]/10 overflow-hidden shadow-lg">
              <div className="px-4 py-3 bg-[#F5F3ED] border-b border-[#17251E]/10 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#102D23] tabular-nums">
                  {searchResults.length === 0
                    ? `Nenhum resultado para "${query.trim()}"`
                    : `${searchResults.length} ${
                        searchResults.length === 1 ? 'resultado encontrado' : 'resultados encontrados'
                      }`}
                </p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-medium text-[#287A50] hover:underline whitespace-nowrap"
                >
                  Limpar
                </button>
              </div>

              {searchResults.length === 0 ? (
                <div className="p-5 text-sm text-[#17251E]/70">
                  Tente buscar por termos como <strong className="text-[#102D23]">oração</strong>,{' '}
                  <strong className="text-[#102D23]">Salmos</strong>,{' '}
                  <strong className="text-[#102D23]">visitante</strong> ou{' '}
                  <strong className="text-[#102D23]">roteiro</strong>.
                </div>
              ) : (
                <ul className="divide-y divide-[#17251E]/10">
                  {searchResults.map((match) => {
                    if (match.kind === 'activity') {
                      return (
                        <li key={`act-${match.item.id}`}>
                          <button
                            type="button"
                            onClick={() => onSelectActivity(match.item)}
                            className="w-full text-left px-4 py-3.5 hover:bg-[#F5F3ED]/70 transition-colors flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-display text-sm font-bold text-[#102D23] truncate">
                                {match.item.title}
                              </p>
                              <p className="text-xs text-[#17251E]/65 mt-0.5 truncate">
                                {match.categoryName} · {match.item.duration} ·{' '}
                                {match.item.biblicalConnection.reference}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#287A50] shrink-0" />
                          </button>
                        </li>
                      );
                    }

                    if (match.kind === 'reflection') {
                      return (
                        <li key={`ref-${match.item.id}`}>
                          <button
                            type="button"
                            onClick={() => onSelectBonus('reflexoes-5-min')}
                            className="w-full text-left px-4 py-3.5 hover:bg-[#F5F3ED]/70 transition-colors flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-display text-sm font-bold text-[#102D23] truncate">
                                {match.item.title}
                              </p>
                              <p className="text-xs text-[#17251E]/65 mt-0.5 truncate">
                                Reflexão de 5 min · {match.item.theme} · {match.item.reference}
                              </p>
                            </div>
                            <BookOpen className="w-4 h-4 text-[#6B429E] shrink-0" />
                          </button>
                        </li>
                      );
                    }

                    return (
                      <li key={`wpp-${match.item.id}`}>
                        <button
                          type="button"
                          onClick={() => onSelectBonus('mensagens-whatsapp')}
                          className="w-full text-left px-4 py-3.5 hover:bg-[#F5F3ED]/70 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-[#102D23] truncate">
                              {match.item.title}
                            </p>
                            <p className="text-xs text-[#17251E]/65 mt-0.5 truncate">
                              Mensagem WhatsApp · {match.item.category}
                            </p>
                          </div>
                          <MessageSquareText className="w-4 h-4 text-[#1E5AA8] shrink-0" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 1: 10 CATEGORIAS DO ACERVO — Light Cream Canvas (#F5F3ED) */}
      <section className="bg-[#F5F3ED] py-7 sm:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102D23] tracking-tight">
                Categorias do Acervo
              </h2>
              <p className="text-sm text-[#17251E]/70 mt-0.5">
                Toque em uma categoria para abrir atividades prontas para sua célula.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {CATEGORIES.map((category) => {
              const publishedCount = getPublishedCountForCategory(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className="group text-left bg-white rounded-2xl overflow-hidden border border-[#17251E]/10 hover:border-[#102D23]/30 transition-all duration-150 active:scale-[0.985] flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287A50]"
                >
                  {/* Visual top image with subtle colored bar & icon */}
                  <div className="relative h-24 sm:h-28 w-full overflow-hidden">
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      fallbackBg={category.accentColor}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(180deg, rgba(16,45,35,0.12) 0%, ${category.accentColor}CC 100%)`,
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute bottom-2.5 left-2.5 h-9 w-9 rounded-xl flex items-center justify-center text-white shadow-sm border border-white/25"
                      style={{ backgroundColor: category.accentColor }}
                      aria-hidden="true"
                    >
                      <CategoryIcon name={category.iconName} className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Distinct colored accent bar */}
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: category.accentColor }}
                    aria-hidden="true"
                  />

                  {/* Compact readable card body */}
                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <h3 className="font-display text-[13px] sm:text-sm font-bold text-[#17251E] leading-snug">
                      {category.name}
                    </h3>
                    <div className="flex items-center justify-between gap-1 pt-0.5">
                      <span
                        className="text-xs font-semibold tabular-nums"
                        style={{ color: category.textColor }}
                      >
                        {publishedCount}{' '}
                        {publishedCount === 1 ? 'disponível' : 'disponíveis'}
                      </span>
                      <ChevronRight
                        className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                        style={{ color: category.accentColor }}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: FERRAMENTAS DO LÍDER (3 BÔNUS DESBLOQUEADOS) — Deep Green (#183D30) */}
      <section className="bg-[#183D30] text-white py-8 sm:py-11">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-5 sm:mb-6">
            <p className="text-xs font-medium text-[#C6A36A] mb-1">
              Liberados no seu Plano Premium
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Ferramentas do Líder
            </h2>
            <p className="text-sm text-white/75 mt-1 max-w-2xl">
              Três recursos práticos já desbloqueados para planejar o ano, ministrar reflexões de 5
              minutos e cuidar da sua célula pelo WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BONUSES.map((bonus) => (
              <div
                key={bonus.id}
                className="bg-[#102D23] rounded-2xl overflow-hidden border border-white/12 flex flex-col"
              >
                <div className="relative h-36 sm:h-40 w-full overflow-hidden">
                  <SafeImage
                    src={bonus.image}
                    alt={bonus.title}
                    fallbackBg="#102D23"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#102D23] via-[#102D23]/25 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-3 left-4 text-xs font-display font-bold text-[#F5E7CB]">
                    {bonus.numberLabel}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-white leading-snug">
                      {bonus.title}
                    </h3>
                    <p className="text-sm text-white/75 mt-1.5 leading-relaxed">
                      {bonus.shortDescription}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectBonus(bonus.id)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <span>
                      {bonus.id === 'planejador-anual'
                        ? 'Abrir meu planejador'
                        : 'Abrir ferramenta'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: LOJA DO LÍDER — Soft Gold Contrasting Band (#F5E7CB) */}
      <section className="bg-[#F5E7CB] py-8 sm:py-11 border-t border-[#C6A36A]/45">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-semibold text-[#183D30] mb-1">
                Recursos complementares opcionais
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#102D23] tracking-tight">
                Loja do Líder
              </h2>
              <p className="text-sm text-[#17251E]/80 mt-1 max-w-2xl">
                Conheça materiais adicionais para aprofundar suas ministrações, organizar o
                crescimento da sua célula e fortalecer sua caminhada espiritual.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStoreTab}
              className="self-start sm:self-auto min-h-[44px] px-4 py-2 rounded-xl bg-[#102D23] hover:bg-[#183D30] text-white font-display font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Ver todos ({STORE_PRODUCTS.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl p-4 border border-[#C6A36A]/45 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <ProductCover product={product} />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#102D23] leading-snug">
                      {product.title}
                    </h3>
                    <p className="text-xs text-[#17251E]/75 mt-1 leading-relaxed line-clamp-2">
                      {product.shortBenefit}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#17251E]/10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-extrabold text-[#102D23] tabular-nums">
                      {product.priceFormatted}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#183D30]">
                      <Lock className="w-3.5 h-3.5 text-[#C6A36A]" />
                      <span>Adicional</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Desbloquear recurso</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
