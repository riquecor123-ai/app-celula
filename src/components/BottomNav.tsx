import { Heart, Home, ShoppingBag } from 'lucide-react';

export type MainTab = 'inicio' | 'favoritos' | 'loja';

interface BottomNavProps {
  activeTab: MainTab;
  favoritesCount: number;
  onSelectTab: (tab: MainTab) => void;
}

export function BottomNav({
  activeTab,
  favoritesCount,
  onSelectTab,
}: BottomNavProps) {
  const items: { id: MainTab; label: string; icon: typeof Home }[] = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'favoritos', label: 'Favoritos', icon: Heart },
    { id: 'loja', label: 'Loja', icon: ShoppingBag },
  ];

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#17251E]/12 md:hidden pb-safe"
    >
      <div className="grid grid-cols-3 h-16 max-w-lg mx-auto">
        {items.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#287A50] ${
                isActive ? 'text-[#102D23]' : 'text-[#17251E]/55 hover:text-[#102D23]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full bg-[#287A50]"
                  aria-hidden="true"
                />
              )}
              <span className="relative">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.3 : 1.8}
                  fill={isActive && id === 'favoritos' ? '#287A50' : 'none'}
                  color={isActive ? '#287A50' : 'currentColor'}
                />
                {id === 'favoritos' && favoritesCount > 0 && (
                  <span className="absolute -top-1.5 -right-3 text-[10px] font-semibold tabular-nums text-[#287A50]">
                    {favoritesCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] mt-1 leading-none whitespace-nowrap ${
                  isActive ? 'font-semibold text-[#102D23]' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
