import { useEffect, useState } from 'react';
import type {
  Activity,
  BonusMetadata,
  Category,
  FavoriteKind,
  FavoriteRecord,
  PlannerWeekEntry,
  StoreProduct,
} from './types/acervo';
import { getCategoryById } from './data';
import {
  isItemFavorited,
  loadFavorites,
  loadPlannerWeeks,
  savePlannerWeek,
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

type ScreenState =
  | { view: 'home' }
  | { view: 'category'; category: Category }
  | { view: 'activity'; activity: Activity; returnTo: 'home' | 'category' | 'favorites' }
  | { view: 'bonus'; bonusId: BonusMetadata['id'] }
  | { view: 'favorites' }
  | { view: 'store' };

export default function App() {
  const [planContext] = useState(() => getCurrentPlanContext());
  const [screen, setScreen] = useState<ScreenState>({ view: 'home' });
  const [favorites, setFavorites] = useState<FavoriteRecord[]>(() => loadFavorites());
  const [plannerWeeks, setPlannerWeeks] = useState<PlannerWeekEntry[]>(() => loadPlannerWeeks());
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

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

  const handleSavePlannerWeek = (entry: PlannerWeekEntry) => {
    const updated = savePlannerWeek(entry);
    setPlannerWeeks(updated);
  };

  const handleOpenActivity = (
    activity: Activity,
    returnTo: 'home' | 'category' | 'favorites'
  ) => {
    setScreen({ view: 'activity', activity, returnTo });
  };

  const handleBackFromActivity = (activity: Activity, returnTo: 'home' | 'category' | 'favorites') => {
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
            onBack={() => handleBackFromActivity(screen.activity, screen.returnTo)}
            onToggleFavorite={() => handleToggleFavorite(screen.activity.id, 'activity')}
            onSelectProduct={(product) => setSelectedProduct(product)}
          />
        )}

        {screen.view === 'bonus' && screen.bonusId === 'planejador-anual' && (
          <PlannerBonusView
            weeks={plannerWeeks}
            onSaveWeek={handleSavePlannerWeek}
            onBack={() => setScreen({ view: 'home' })}
          />
        )}

        {screen.view === 'bonus' && screen.bonusId === 'reflexoes-5-min' && (
          <ReflectionsBonusView
            favorites={favorites}
            onToggleFavorite={(id) => handleToggleFavorite(id, 'reflection')}
            onBack={() => setScreen({ view: 'home' })}
          />
        )}

        {screen.view === 'bonus' && screen.bonusId === 'mensagens-whatsapp' && (
          <WhatsAppBonusView
            favorites={favorites}
            onToggleFavorite={(id) => handleToggleFavorite(id, 'whatsapp')}
            onBack={() => setScreen({ view: 'home' })}
          />
        )}

        {screen.view === 'favorites' && (
          <FavoritesView
            favorites={favorites}
            onSelectActivity={(activity) => handleOpenActivity(activity, 'favorites')}
            onSelectBonus={(bonusId) => setScreen({ view: 'bonus', bonusId })}
            onRemoveFavorite={(id, kind) => handleToggleFavorite(id, kind)}
            onExploreHome={() => setScreen({ view: 'home' })}
          />
        )}

        {screen.view === 'store' && (
          <StoreView onSelectProduct={(product) => setSelectedProduct(product)} />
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
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
