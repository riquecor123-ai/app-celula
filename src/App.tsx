import { useEffect, useState } from 'react';
import type {
  Activity,
  BonusMetadata,
  Category,
  FavoriteKind,
  FavoriteRecord,
  PlannerPlan,
  StoreProduct,
  WhatsAppInviteDraft,
} from './types/acervo';
import { STORE_PRODUCTS, getCategoryById, getWhatsAppMessageForSpecial } from './data';
import {
  isItemFavorited,
  loadFavorites,
  loadLocallyUnlockedProductIds,
  loadPlannerPlan,
  saveLocallyUnlockedProductIds,
  savePlannerPlan,
  toggleFavoriteRecord,
} from './services/storage';
import { getCurrentPlanContext } from './services/accessControl';
import { BrandLogo } from './components/BrandLogo';
import { BottomNav, type MainTab } from './components/BottomNav';
import { ProductModal } from './components/ProductModal';
import { HomeView } from './views/HomeView';
import { CategoryView } from './views/CategoryView';
import { ActivityDetailView } from './views/ActivityDetailView';
import { PlannerBonusView } from './views/PlannerBonusView';
import { ReflectionsBonusView } from './views/ReflectionsBonusView';
import { WhatsAppBonusView } from './views/WhatsAppBonusView';
import { FavoritesView } from './views/FavoritesView';
import { StoreView } from './views/StoreView';

type ActivityReturnTarget = 'home' | 'category' | 'favorites' | 'planner';

type ScreenState =
  | { view: 'home' }
  | { view: 'category'; category: Category }
  | {
      view: 'activity';
      activity: Activity;
      returnTo: ActivityReturnTarget;
      plannerWeekNumber?: number | null;
    }
  | {
      view: 'bonus';
      bonusId: BonusMetadata['id'];
      plannerWeekNumber?: number | null;
      inviteDraft?: WhatsAppInviteDraft | null;
      reflectionId?: string | null;
      reflectionSearch?: string;
      reflectionContext?: string;
      returnToPlannerWeek?: number | null;
      returnToFavorites?: boolean;
      returnToActivity?: {
        activity: Activity;
        returnTo: ActivityReturnTarget;
        plannerWeekNumber?: number | null;
      } | null;
    }
  | { view: 'favorites' }
  | { view: 'store' };

export default function App() {
  const [planContext, setPlanContext] = useState(() => {
    const base = getCurrentPlanContext();
    const localUnlocked = loadLocallyUnlockedProductIds();
    return {
      ...base,
      verifiedProductIds: Array.from(new Set([...base.verifiedProductIds, ...localUnlocked])),
    };
  });
  const [screen, setScreen] = useState<ScreenState>({ view: 'home' });
  const [favorites, setFavorites] = useState<FavoriteRecord[]>(() => loadFavorites());
  const [plannerPlan, setPlannerPlan] = useState<PlannerPlan>(() => loadPlannerPlan());
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);

  // Detect Waipy post-purchase redirect (?liberado=pregacoes-prontas or slug)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('liberado');
    if (!raw) return;

    const tokens = raw
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const matchedProducts = STORE_PRODUCTS.filter(
      (p) => tokens.includes(p.id.toLowerCase()) || tokens.includes(p.slug.toLowerCase())
    );

    if (matchedProducts.length > 0) {
      const matchedIds = matchedProducts.map((p) => p.id);
      const merged = saveLocallyUnlockedProductIds(matchedIds);
      setPlanContext((prev) => ({
        ...prev,
        verifiedProductIds: Array.from(new Set([...prev.verifiedProductIds, ...merged])),
      }));
      setUnlockNotice(
        matchedProducts.length === 1
          ? `${matchedProducts[0].title} foi marcado como desbloqueado neste dispositivo.`
          : `${matchedProducts.length} recursos foram marcados como desbloqueados neste dispositivo.`
      );
      setScreen({ view: 'store' });
      setSelectedProduct(matchedProducts[0]);
    }

    // Clean query param so refreshing does not re-trigger the unlock modal
    params.delete('liberado');
    const cleanSearch = params.toString();
    const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [screen]);

  const activeTab: MainTab =
    screen.view === 'favorites'
      ? 'favoritos'
      : screen.view === 'store'
      ? 'loja'
      : 'inicio';

  const handleSelectTab = (tab: MainTab) => {
    if (tab === 'inicio') setScreen({ view: 'home' });
    if (tab === 'favoritos') setScreen({ view: 'favorites' });
    if (tab === 'loja') setScreen({ view: 'store' });
  };

  const handleToggleFavorite = (id: string, kind: FavoriteKind) => {
    setFavorites((prev) => toggleFavoriteRecord(prev, id, kind));
  };

  const handleUpdatePlannerPlan = (next: PlannerPlan) => {
    const saved = savePlannerPlan(next);
    setPlannerPlan(saved);
  };

  const handleOpenActivity = (
    activity: Activity,
    returnTo: ActivityReturnTarget,
    plannerWeekNumber?: number | null
  ) => {
    setScreen({ view: 'activity', activity, returnTo, plannerWeekNumber });
  };

  const handleBackFromActivity = (
    activity: Activity,
    returnTo: ActivityReturnTarget,
    plannerWeekNumber?: number | null
  ) => {
    if (returnTo === 'planner') {
      setScreen({
        view: 'bonus',
        bonusId: 'planejador-anual',
        plannerWeekNumber: plannerWeekNumber ?? null,
      });
      return;
    }
    if (returnTo === 'favorites') {
      setScreen({ view: 'favorites' });
      return;
    }
    if (returnTo === 'category') {
      const cat = getCategoryById(activity.categoryId);
      if (cat) {
        setScreen({ view: 'category', category: cat });
        return;
      }
    }
    setScreen({ view: 'home' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3ED] text-[#17251E]">
      {/* Top Bar — Non-sticky on mobile to preserve viewport space; 3-zone contract on desktop */}
      <header className="bg-[#102D23] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <BrandLogo onClick={() => setScreen({ view: 'home' })} />

          <nav
            aria-label="Navegação principal desktop"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => handleSelectTab('inicio')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
                activeTab === 'inicio'
                  ? 'text-[#F5E7CB] border-b-2 border-[#C6A36A]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('favoritos')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 inline-flex items-center gap-1.5 ${
                activeTab === 'favoritos'
                  ? 'text-[#F5E7CB] border-b-2 border-[#C6A36A]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span>Favoritos</span>
              {favorites.length > 0 && (
                <span className="text-xs text-[#C6A36A] tabular-nums">({favorites.length})</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('loja')}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
                activeTab === 'loja'
                  ? 'text-[#F5E7CB] border-b-2 border-[#C6A36A]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Loja
            </button>
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setScreen({ view: 'bonus', bonusId: 'planejador-anual' })}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
            >
              Planejador Anual
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-10">
        {unlockNotice && (
          <div className="bg-[#DCEFE1] border-b border-[#287A50]/25 px-4 py-3">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-xs sm:text-sm text-[#102D23]">
              <span className="font-medium">{unlockNotice}</span>
              <button
                type="button"
                onClick={() => setUnlockNotice(null)}
                className="font-display font-bold text-[#287A50] hover:underline whitespace-nowrap shrink-0"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

        {screen.view === 'home' && (
          <HomeView
            onSelectCategory={(category) => setScreen({ view: 'category', category })}
            onSelectActivity={(activity) => handleOpenActivity(activity, 'home')}
            onSelectBonus={(bonusId) => setScreen({ view: 'bonus', bonusId })}
            onSelectProduct={(product) => setSelectedProduct(product)}
            onOpenStoreTab={() => setScreen({ view: 'store' })}
          />
        )}

        {screen.view === 'category' && (
          <CategoryView
            category={screen.category}
            favorites={favorites}
            onBack={() => setScreen({ view: 'home' })}
            onSelectActivity={(activity) => handleOpenActivity(activity, 'category')}
            onToggleFavorite={(activityId) => handleToggleFavorite(activityId, 'activity')}
          />
        )}

        {screen.view === 'activity' && (
          <ActivityDetailView
            activity={screen.activity}
            isFavorited={isItemFavorited(favorites, screen.activity.id, 'activity')}
            planContext={planContext}
            onBack={() =>
              handleBackFromActivity(
                screen.activity,
                screen.returnTo,
                screen.plannerWeekNumber
              )
            }
            onToggleFavorite={() => handleToggleFavorite(screen.activity.id, 'activity')}
            onSelectProduct={(product) => setSelectedProduct(product)}
            onPrepareSpecialInvite={(specialActivity) => {
              const matched = getWhatsAppMessageForSpecial(specialActivity.id);
              setScreen({
                view: 'bonus',
                bonusId: 'mensagens-whatsapp',
                inviteDraft: {
                  cellName: plannerPlan.config.cellName || undefined,
                  time: plannerPlan.config.defaultTime || undefined,
                  location: plannerPlan.config.defaultLocation || undefined,
                  eventName: specialActivity.title,
                  theme: specialActivity.title,
                  reference: specialActivity.biblicalConnection.reference,
                  initialMessageId: matched?.id ?? 'wpp-088',
                  actionLabel: specialActivity.title,
                },
                returnToActivity: {
                  activity: screen.activity,
                  returnTo: screen.returnTo,
                  plannerWeekNumber: screen.plannerWeekNumber,
                },
              });
            }}
          />
        )}

        {screen.view === 'bonus' && screen.bonusId === 'planejador-anual' && (
          <PlannerBonusView
            key={`planner-${screen.plannerWeekNumber ?? 'main'}`}
            plan={plannerPlan}
            initialWeekNumber={screen.plannerWeekNumber ?? null}
            onUpdatePlan={handleUpdatePlannerPlan}
            onOpenActivity={(activity, fromWeekNumber) =>
              handleOpenActivity(activity, 'planner', fromWeekNumber ?? null)
            }
            onPrepareInvite={(draft, fromWeekNumber) =>
              setScreen({
                view: 'bonus',
                bonusId: 'mensagens-whatsapp',
                inviteDraft: draft,
                returnToPlannerWeek: fromWeekNumber,
              })
            }
            onFindReflection={(query, contextLabel, fromWeekNumber) =>
              setScreen({
                view: 'bonus',
                bonusId: 'reflexoes-5-min',
                reflectionSearch: query,
                reflectionContext: contextLabel,
                returnToPlannerWeek: fromWeekNumber,
              })
            }
            onOpenReflection={(reflectionId, fromWeekNumber) =>
              setScreen({
                view: 'bonus',
                bonusId: 'reflexoes-5-min',
                reflectionId,
                returnToPlannerWeek: fromWeekNumber,
              })
            }
            onSelectProduct={(product) => setSelectedProduct(product)}
            onBack={() => setScreen({ view: 'home' })}
          />
        )}

        {screen.view === 'bonus' && screen.bonusId === 'reflexoes-5-min' && (
          <ReflectionsBonusView
            favorites={favorites}
            planContext={planContext}
            onToggleFavorite={(id) => handleToggleFavorite(id, 'reflection')}
            onSelectProduct={(product) => setSelectedProduct(product)}
            initialSearch={screen.reflectionSearch ?? ''}
            initialReflectionId={screen.reflectionId ?? null}
            contextLabel={screen.reflectionContext}
            backLabel={
              screen.returnToPlannerWeek
                ? `Voltar à Semana ${String(screen.returnToPlannerWeek).padStart(2, '0')}`
                : screen.returnToFavorites
                ? 'Voltar aos favoritos'
                : 'Voltar ao início'
            }
            onBack={() =>
              screen.returnToPlannerWeek
                ? setScreen({
                    view: 'bonus',
                    bonusId: 'planejador-anual',
                    plannerWeekNumber: screen.returnToPlannerWeek,
                  })
                : screen.returnToFavorites
                ? setScreen({ view: 'favorites' })
                : setScreen({ view: 'home' })
            }
          />
        )}

        {screen.view === 'bonus' && screen.bonusId === 'mensagens-whatsapp' && (
          <WhatsAppBonusView
            favorites={favorites}
            onToggleFavorite={(id) => handleToggleFavorite(id, 'whatsapp')}
            onOpenStoreTab={() => setScreen({ view: 'store' })}
            onOpenPlanner={() => setScreen({ view: 'bonus', bonusId: 'planejador-anual' })}
            inviteDraft={screen.inviteDraft ?? null}
            backLabel={
              screen.returnToPlannerWeek
                ? `Voltar à Semana ${String(screen.returnToPlannerWeek).padStart(2, '0')}`
                : screen.returnToActivity
                ? 'Voltar ao encontro especial'
                : screen.returnToFavorites
                ? 'Voltar aos favoritos'
                : 'Voltar ao início'
            }
            onBack={() =>
              screen.returnToPlannerWeek
                ? setScreen({
                    view: 'bonus',
                    bonusId: 'planejador-anual',
                    plannerWeekNumber: screen.returnToPlannerWeek,
                  })
                : screen.returnToActivity
                ? setScreen({
                    view: 'activity',
                    activity: screen.returnToActivity.activity,
                    returnTo: screen.returnToActivity.returnTo,
                    plannerWeekNumber: screen.returnToActivity.plannerWeekNumber,
                  })
                : screen.returnToFavorites
                ? setScreen({ view: 'favorites' })
                : setScreen({ view: 'home' })
            }
          />
        )}

        {screen.view === 'favorites' && (
          <FavoritesView
            favorites={favorites}
            onSelectActivity={(activity) => handleOpenActivity(activity, 'favorites')}
            onOpenReflection={(reflectionId) =>
              setScreen({
                view: 'bonus',
                bonusId: 'reflexoes-5-min',
                reflectionId,
                returnToFavorites: true,
              })
            }
            onOpenWhatsAppMessage={(messageId) =>
              setScreen({
                view: 'bonus',
                bonusId: 'mensagens-whatsapp',
                inviteDraft: {
                  cellName: plannerPlan.config.cellName || undefined,
                  time: plannerPlan.config.defaultTime || undefined,
                  location: plannerPlan.config.defaultLocation || undefined,
                  initialMessageId: messageId,
                },
                returnToFavorites: true,
              })
            }
            onRemoveFavorite={(id, kind) => handleToggleFavorite(id, kind)}
            onExploreHome={() => setScreen({ view: 'home' })}
          />
        )}

        {screen.view === 'store' && (
          <StoreView
            planContext={planContext}
            onSelectProduct={(product) => setSelectedProduct(product)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#102D23] text-white/70 border-t border-white/10 pb-20 md:pb-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <p className="font-display font-semibold text-white">
            Acervo do Líder de Célula · {planContext.planName}
          </p>
          <p>Escolha. Abra. Aplique.</p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation — Strictly 3 Options */}
      <BottomNav
        activeTab={activeTab}
        favoritesCount={favorites.length}
        onSelectTab={handleSelectTab}
      />

      {/* Store Product Showcase Modal */}
      <ProductModal
        product={selectedProduct}
        planContext={planContext}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
