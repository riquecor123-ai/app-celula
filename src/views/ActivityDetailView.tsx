import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  Copy,
  Heart,
  Lightbulb,
  Lock,
  Share2,
  Users,
} from 'lucide-react';
import type { Activity, StoreProduct } from '../types/acervo';
import { getCategoryById, getStoreProductById } from '../data';
import {
  copyTextToClipboard,
  formatActivityForShare,
  shareContent,
} from '../services/share';
import { ProductCover } from '../components/ProductCover';
import { SafeImage } from '../components/SafeImage';

interface ActivityDetailViewProps {
  activity: Activity;
  isFavorited: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onSelectProduct: (product: StoreProduct) => void;
}

export function ActivityDetailView({
  activity,
  isFavorited,
  onBack,
  onToggleFavorite,
  onSelectProduct,
}: ActivityDetailViewProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const category = getCategoryById(activity.categoryId);
  const recommendedProduct = getStoreProductById(activity.recommendedProductId);
  const categoryName = category?.name ?? 'Acervo';

  const triggerFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === message ? null : curr));
    }, 2600);
  };

  const handleCopy = async () => {
    const formatted = formatActivityForShare(activity, categoryName);
    const ok = await copyTextToClipboard(formatted);
    triggerFeedback(ok ? 'Conteúdo copiado para a área de transferência.' : 'Não foi possível copiar.');
  };

  const handleShare = async () => {
    const formatted = formatActivityForShare(activity, categoryName);
    const result = await shareContent({
      title: activity.title,
      text: formatted,
    });
    if (result === 'copied') {
      triggerFeedback('Texto formatado copiado! Cole no WhatsApp da sua célula.');
    } else if (result === 'shared') {
      triggerFeedback('Compartilhado com sucesso.');
    }
  };

  return (
    <div className="bg-[#F5F3ED] min-h-screen pb-8">
      {/* Top Category Strip */}
      <div
        className="text-white"
        style={{ backgroundColor: category?.accentColor ?? '#183D30' }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>

          <p className="text-xs font-semibold text-white/85">
            {categoryName}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight mt-1 [text-wrap:balance]">
            {activity.title}
          </h1>

          {/* Clean Unboxed Metadata */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 shrink-0" />
              <span>{activity.duration}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 shrink-0" />
              <span>{activity.participants}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Action Bar: Favoritar, Copiar, Compartilhar */}
        <div className="bg-white rounded-2xl p-2.5 border border-[#17251E]/10 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorited}
            className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              isFavorited
                ? 'bg-[#E9F5EE] text-[#184F32]'
                : 'bg-[#F5F3ED] text-[#17251E] hover:bg-[#EAE6DC]'
            }`}
          >
            <Heart
              className="w-4 h-4 shrink-0"
              fill={isFavorited ? '#287A50' : 'none'}
              color={isFavorited ? '#287A50' : 'currentColor'}
            />
            <span>{isFavorited ? 'Favoritado' : 'Favoritar'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Copy className="w-4 h-4 shrink-0 text-[#287A50]" />
            <span>Copiar</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>Compartilhar</span>
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className="rounded-xl bg-[#102D23] text-white px-4 py-3 text-sm flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Illustrative Image (when relevant) */}
        {activity.image && (
          <div className="rounded-2xl overflow-hidden border border-[#17251E]/10 h-52 sm:h-64 bg-[#183D30]">
            <SafeImage
              src={activity.image}
              alt={activity.title}
              fallbackBg={category?.accentColor ?? '#183D30'}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Objetivo & Materiais — Soft Contrasting Pair */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10">
            <h2 className="font-display text-sm font-bold text-[#102D23] mb-2">
              Objetivo
            </h2>
            <p className="text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed">
              {activity.objective}
            </p>
          </section>

          <section
            className="rounded-2xl p-5 border border-[#17251E]/10"
            style={{ backgroundColor: category?.softBgColor ?? '#E9F5EE' }}
          >
            <h2
              className="font-display text-sm font-bold mb-2"
              style={{ color: category?.textColor ?? '#102D23' }}
            >
              Materiais necessários
            </h2>
            <ul className="space-y-1.5 text-sm sm:text-[15px] text-[#17251E]/90">
              {activity.materials.map((material) => (
                <li key={material} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: category?.accentColor ?? '#287A50' }}
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{material}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Full Meeting Stages for Roteiros Completos */}
        {activity.meetingStages && activity.meetingStages.length > 0 && (
          <section className="bg-white rounded-2xl p-5 sm:p-6 border border-[#17251E]/10 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#102D23]">
                Etapas completas do encontro
              </h2>
              <p className="text-xs sm:text-sm text-[#17251E]/65 mt-0.5">
                Da recepção acolhedora até a oração final de encerramento.
              </p>
            </div>

            <div className="divide-y divide-[#17251E]/10">
              {activity.meetingStages.map((stage) => (
                <div key={stage.stageName} className="py-4 first:pt-1 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#102D23]">
                      {stage.stageName}
                    </h3>
                    <span className="text-xs font-semibold text-[#287A50] whitespace-nowrap tabular-nums">
                      {stage.duration}
                    </span>
                  </div>
                  <p className="text-sm sm:text-[15px] text-[#17251E]/85 leading-relaxed mt-1.5">
                    {stage.instructions}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Passo a passo */}
        <section className="bg-white rounded-2xl p-5 sm:p-6 border border-[#17251E]/10">
          <h2 className="font-display text-lg font-bold text-[#102D23] mb-4">
            {activity.meetingStages ? 'Preparação e condução passo a passo' : 'Passo a passo'}
          </h2>
          <ol className="space-y-4">
            {activity.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3.5">
                <span className="h-7 w-7 rounded-lg bg-[#102D23] text-[#F5E7CB] font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {index + 1}
                </span>
                <p className="text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed flex-1">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Conexão Bíblica — Deep Green Block */}
        <section className="bg-[#183D30] text-white rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[#C6A36A] mb-2">
            <BookOpen className="w-4 h-4 shrink-0" />
            <h2 className="font-display text-sm font-bold">
              Conexão bíblica · {activity.biblicalConnection.reference}
            </h2>
          </div>
          <blockquote className="text-base sm:text-lg font-medium text-white leading-relaxed">
            “{activity.biblicalConnection.verseText}”
          </blockquote>
          <p className="text-sm text-white/80 leading-relaxed mt-3 pt-3 border-t border-white/15">
            {activity.biblicalConnection.explanation}
          </p>
        </section>

        {/* Perguntas para reflexão */}
        <section className="bg-white rounded-2xl p-5 sm:p-6 border border-[#17251E]/10">
          <h2 className="font-display text-lg font-bold text-[#102D23] mb-3">
            Perguntas para reflexão
          </h2>
          <ul className="space-y-3">
            {activity.reflectionQuestions.map((question, idx) => (
              <li
                key={question}
                className="flex items-start gap-3 text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed"
              >
                <span className="font-display text-xs font-bold text-[#287A50] mt-1 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{question}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Aplicação prática + Dica para o líder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <section className="bg-[#E9F5EE] rounded-2xl p-5 border border-[#287A50]/20">
            <h2 className="font-display text-sm font-bold text-[#102D23] mb-2">
              Aplicação prática
            </h2>
            <p className="text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed">
              {activity.practicalApplication}
            </p>
          </section>

          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/12">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-[#C6A36A] shrink-0" />
              <h2 className="font-display text-sm font-bold text-[#102D23]">
                Dica para o líder
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-[#17251E]/90 leading-relaxed">
              {activity.leaderTip}
            </p>
          </section>
        </div>

        {/* ENRIQUEÇA ESTE ENCONTRO — Soft Gold (#F5E7CB) Strategic Monetization & Free Value Block */}
        <section
          aria-labelledby="enriqueca-heading"
          className="rounded-2xl bg-[#F5E7CB] border border-[#C6A36A] p-5 sm:p-6 space-y-5"
        >
          <div>
            <p className="text-xs font-semibold text-[#183D30]">
              Para levar sua célula ainda mais longe
            </p>
            <h2
              id="enriqueca-heading"
              className="font-display text-xl font-extrabold text-[#102D23] mt-0.5"
            >
              Enriqueça este encontro
            </h2>
          </div>

          {/* Free Practical Suggestion */}
          <div className="bg-white/85 rounded-xl p-4 border border-[#C6A36A]/45">
            <p className="font-display text-xs font-bold text-[#287A50] mb-1">
              Sugestão prática gratuita
            </p>
            <p className="text-sm sm:text-[15px] text-[#17251E] leading-relaxed">
              {activity.freeEnrichmentTip}
            </p>
          </div>

          {/* Single Related Additional Product (only rendered when available) */}
          {recommendedProduct && (
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-[#C6A36A]/70 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <ProductCover product={recommendedProduct} compact />

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#183D30]">
                  <Lock className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
                  <span>Recurso adicional recomendado para este tema</span>
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#102D23] leading-snug">
                  {recommendedProduct.title}
                </h3>
                <p className="text-sm text-[#17251E]/80 leading-relaxed">
                  {recommendedProduct.shortBenefit}
                </p>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="font-display text-lg font-extrabold text-[#102D23] tabular-nums">
                    {recommendedProduct.priceFormatted}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(recommendedProduct)}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Desbloquear recurso</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
