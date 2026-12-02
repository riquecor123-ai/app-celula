import { ArrowLeft, ArrowRight, Clock, Heart, Users } from 'lucide-react';
import type { Activity, Category, FavoriteRecord } from '../types/acervo';
import { getPublishedActivitiesByCategory } from '../data';
import { isItemFavorited } from '../services/storage';
import { CategoryIcon } from '../components/CategoryIcon';
import { SafeImage } from '../components/SafeImage';

interface CategoryViewProps {
  category: Category;
  favorites: FavoriteRecord[];
  onBack: () => void;
  onSelectActivity: (activity: Activity) => void;
  onToggleFavorite: (activityId: string) => void;
}

export function CategoryView({
  category,
  favorites,
  onBack,
  onSelectActivity,
  onToggleFavorite,
}: CategoryViewProps) {
  const activities = getPublishedActivitiesByCategory(category.id);
  const isScriptCategory = category.id === 'roteiros-completos';

  return (
    <div className="min-h-[70vh] bg-[#F5F3ED]">
      {/* Category Header Band in Category Color */}
      <section
        className="text-white"
        style={{ backgroundColor: category.accentColor }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar às categorias</span>
          </button>

          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <CategoryIcon name={category.iconName} className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {category.name}
              </h1>
              <p className="text-sm sm:text-base text-white/85 mt-1.5 leading-relaxed max-w-2xl">
                {category.description}
              </p>
              <p className="text-xs font-semibold text-white/90 mt-2.5 tabular-nums">
                {activities.length}{' '}
                {activities.length === 1 ? 'conteúdo disponível' : 'conteúdos disponíveis'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Activity List */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activities.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-[#17251E]/10">
            <p className="font-display text-base font-bold text-[#102D23]">
              Novos conteúdos chegando em breve
            </p>
            <p className="text-sm text-[#17251E]/70 mt-1">
              Esta categoria receberá novas atividades na próxima atualização do acervo.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              const saved = isItemFavorited(favorites, activity.id, 'activity');
              return (
                <article
                  key={activity.id}
                  className="bg-white rounded-2xl overflow-hidden border border-[#17251E]/10 hover:border-[#102D23]/25 transition-colors"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
                    {activity.image && (
                      <div className="sm:col-span-4 h-40 sm:h-auto relative">
                        <SafeImage
                          src={activity.image}
                          alt={activity.title}
                          fallbackBg={category.accentColor}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div
                      className={`p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                        activity.image ? 'sm:col-span-8' : 'sm:col-span-12'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="font-display text-lg font-bold text-[#102D23] leading-snug">
                            {activity.title}
                          </h2>
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(activity.id)}
                            aria-label={
                              saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'
                            }
                            aria-pressed={saved}
                            className={`min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl transition-colors shrink-0 ${
                              saved
                                ? 'text-[#287A50] bg-[#E9F5EE]'
                                : 'text-[#17251E]/45 hover:text-[#102D23] hover:bg-[#F5F3ED]'
                            }`}
                          >
                            <Heart
                              className="w-5 h-5"
                              fill={saved ? '#287A50' : 'none'}
                            />
                          </button>
                        </div>

                        <p className="text-sm text-[#17251E]/80 mt-1.5 leading-relaxed">
                          {activity.shortDescription}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#17251E]/65">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#287A50]" />
                            <span>{activity.duration}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#287A50]" />
                            <span>{activity.participants}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{activity.biblicalConnection.reference}</span>
                        </div>
                      </div>

                      <div className="pt-1 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => onSelectActivity(activity)}
                          className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                        >
                          <span>
                            {isScriptCategory ? 'Abrir roteiro completo' : 'Abrir atividade'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
