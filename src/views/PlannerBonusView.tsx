import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
} from 'lucide-react';
import type { PlannerWeekEntry } from '../types/acervo';
import { ACTIVITIES } from '../data';
import { copyTextToClipboard } from '../services/share';

interface PlannerBonusViewProps {
  weeks: PlannerWeekEntry[];
  onSaveWeek: (entry: PlannerWeekEntry) => void;
  onBack: () => void;
}

const QUARTERS = [
  { id: 1, label: '1º Trimestre', range: [1, 13] as const },
  { id: 2, label: '2º Trimestre', range: [14, 26] as const },
  { id: 3, label: '3º Trimestre', range: [27, 39] as const },
  { id: 4, label: '4º Trimestre', range: [40, 52] as const },
];

export function PlannerBonusView({
  weeks,
  onSaveWeek,
  onBack,
}: PlannerBonusViewProps) {
  const [activeQuarter, setActiveQuarter] = useState(1);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);
  const [toast, setToast] = useState<string | null>(null);

  const quarter = QUARTERS.find((q) => q.id === activeQuarter) ?? QUARTERS[0];
  const visibleWeeks = weeks.filter(
    (w) => w.weekNumber >= quarter.range[0] && w.weekNumber <= quarter.range[1]
  );

  const plannedCount = weeks.filter(
    (w) => w.theme.trim() || w.activityTitle.trim() || w.date.trim() || w.notes.trim()
  ).length;
  const completedCount = weeks.filter((w) => w.completed).length;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleFieldChange = (
    week: PlannerWeekEntry,
    patch: Partial<PlannerWeekEntry>
  ) => {
    onSaveWeek({ ...week, ...patch });
  };

  const handleCopyWeek = async (week: PlannerWeekEntry) => {
    const lines = [
      `*Planejamento da Célula — Semana ${String(week.weekNumber).padStart(2, '0')}*`,
      week.date ? `Data: ${week.date}` : null,
      week.theme ? `Tema: ${week.theme}` : null,
      week.activityTitle ? `Atividade/Roteiro: ${week.activityTitle}` : null,
      week.notes ? `Anotações: ${week.notes}` : null,
    ].filter(Boolean);

    const ok = await copyTextToClipboard(lines.join('\n'));
    showToast(ok ? 'Planejamento da semana copiado.' : 'Não foi possível copiar.');
  };

  return (
    <div className="min-h-screen bg-[#F5F3ED] pb-8">
      {/* Header */}
      <section className="bg-[#183D30] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao início</span>
          </button>

          <p className="text-xs font-semibold text-[#C6A36A]">
            Bônus 01 · Liberado no Plano Completo
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Planejador Anual do Líder de Célula
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-1.5 max-w-2xl">
            Organize datas, temas, atividades e anotações das 52 semanas do ano. Suas alterações
            são salvas automaticamente neste dispositivo.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#F5E7CB] tabular-nums">
            <span>52 semanas</span>
            <span aria-hidden="true">·</span>
            <span>{plannedCount} planejadas</span>
            <span aria-hidden="true">·</span>
            <span>{completedCount} realizadas</span>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Quarter Selector */}
        <div
          role="tablist"
          aria-label="Filtrar semanas por trimestre"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-[#17251E]/10"
        >
          {QUARTERS.map((q) => {
            const active = q.id === activeQuarter;
            return (
              <button
                key={q.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveQuarter(q.id);
                  setExpandedWeek(q.range[0]);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#102D23] text-white'
                    : 'text-[#17251E]/75 hover:bg-[#F5F3ED] hover:text-[#102D23]'
                }`}
              >
                {q.label}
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

        {/* Weeks List */}
        <div className="space-y-3">
          {visibleWeeks.map((week) => {
            const isExpanded = expandedWeek === week.weekNumber;
            const hasContent =
              week.theme.trim() || week.activityTitle.trim() || week.date.trim();

            return (
              <div
                key={week.weekNumber}
                className="bg-white rounded-2xl border border-[#17251E]/10 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleFieldChange(week, { completed: !week.completed })
                    }
                    aria-label={
                      week.completed
                        ? `Desmarcar semana ${week.weekNumber} como realizada`
                        : `Marcar semana ${week.weekNumber} como realizada`
                    }
                    className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#287A50] hover:bg-[#E9F5EE] transition-colors shrink-0"
                  >
                    {week.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#287A50]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#17251E]/30" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedWeek(isExpanded ? null : week.weekNumber)
                    }
                    className="flex-1 min-w-0 text-left py-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#17251E]/60 tabular-nums">
                        <span className="font-display font-bold text-[#102D23]">
                          Semana {String(week.weekNumber).padStart(2, '0')}
                        </span>
                        {week.date && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{week.date}</span>
                          </>
                        )}
                      </div>
                      <p
                        className={`text-sm font-medium truncate mt-0.5 ${
                          hasContent ? 'text-[#17251E]' : 'text-[#17251E]/45'
                        } ${week.completed ? 'line-through opacity-70' : ''}`}
                      >
                        {week.theme.trim() ||
                          week.activityTitle.trim() ||
                          'Toque para planejar tema e atividade'}
                      </p>
                    </div>

                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-[#17251E]/55 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#17251E]/55 shrink-0" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-5 pt-2 border-t border-[#17251E]/10 bg-[#F5F3ED]/55 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor={`week-date-${week.weekNumber}`}
                          className="block text-xs font-semibold text-[#102D23] mb-1.5"
                        >
                          Data do encontro
                        </label>
                        <div className="relative">
                          <Calendar className="w-4 h-4 text-[#17251E]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id={`week-date-${week.weekNumber}`}
                            type="date"
                            value={week.date}
                            onChange={(e) =>
                              handleFieldChange(week, { date: e.target.value })
                            }
                            className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-white border border-[#17251E]/15 text-sm text-[#17251E] focus:outline-none focus:ring-2 focus:ring-[#287A50]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`week-theme-${week.weekNumber}`}
                          className="block text-xs font-semibold text-[#102D23] mb-1.5"
                        >
                          Tema da semana
                        </label>
                        <input
                          id={`week-theme-${week.weekNumber}`}
                          type="text"
                          value={week.theme}
                          onChange={(e) =>
                            handleFieldChange(week, { theme: e.target.value })
                          }
                          placeholder="Ex.: Descansando em Deus"
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#17251E]/15 text-sm text-[#17251E] placeholder:text-[#17251E]/40 focus:outline-none focus:ring-2 focus:ring-[#287A50]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor={`week-activity-pick-${week.weekNumber}`}
                          className="block text-xs font-semibold text-[#102D23] mb-1.5"
                        >
                          Escolher do acervo (opcional)
                        </label>
                        <select
                          id={`week-activity-pick-${week.weekNumber}`}
                          value={week.activityId ?? ''}
                          onChange={(e) => {
                            const selected = ACTIVITIES.find(
                              (a) => a.id === e.target.value
                            );
                            if (selected) {
                              handleFieldChange(week, {
                                activityId: selected.id,
                                activityTitle: selected.title,
                              });
                            } else {
                              handleFieldChange(week, { activityId: '' });
                            }
                          }}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#17251E]/15 text-sm text-[#17251E] focus:outline-none focus:ring-2 focus:ring-[#287A50]"
                        >
                          <option value="">Selecionar atividade ou roteiro...</option>
                          {ACTIVITIES.map((act) => (
                            <option key={act.id} value={act.id}>
                              {act.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`week-activity-text-${week.weekNumber}`}
                          className="block text-xs font-semibold text-[#102D23] mb-1.5"
                        >
                          Atividade ou roteiro escolhido
                        </label>
                        <input
                          id={`week-activity-text-${week.weekNumber}`}
                          type="text"
                          value={week.activityTitle}
                          onChange={(e) =>
                            handleFieldChange(week, {
                              activityTitle: e.target.value,
                            })
                          }
                          placeholder="Digite ou selecione ao lado"
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#17251E]/15 text-sm text-[#17251E] placeholder:text-[#17251E]/40 focus:outline-none focus:ring-2 focus:ring-[#287A50]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`week-notes-${week.weekNumber}`}
                        className="block text-xs font-semibold text-[#102D23] mb-1.5"
                      >
                        Anotações do líder (anfitrião, lanche, visitantes, oração)
                      </label>
                      <textarea
                        id={`week-notes-${week.weekNumber}`}
                        rows={3}
                        value={week.notes}
                        onChange={(e) =>
                          handleFieldChange(week, { notes: e.target.value })
                        }
                        placeholder="Registre detalhes importantes para este encontro..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#17251E]/15 text-sm text-[#17251E] placeholder:text-[#17251E]/40 focus:outline-none focus:ring-2 focus:ring-[#287A50]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-[#287A50] font-medium">
                        Salvo automaticamente no dispositivo
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyWeek(week)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Copy className="w-4 h-4" />
                        <span>Copiar semana</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
