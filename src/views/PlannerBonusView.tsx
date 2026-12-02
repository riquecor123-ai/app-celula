import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Activity,
  PlannerChecklistState,
  PlannerCommunicationChecklist,
  PlannerExtraMeeting,
  PlannerPlan,
  PlannerWeekEntry,
  StoreProduct,
  WhatsAppInviteDraft,
} from '../types/acervo';
import {
  ACTIVITIES,
  getActivityById,
  getActiveStoreProductById,
  getPublishedActivitiesByCategory,
  getRelatedReflectionsForRoteiro,
} from '../data';
import {
  PLANNER_CHECKLIST_ITEMS,
  PLANNER_CYCLES,
  PLANNER_RECOMMENDED_PRODUCT_IDS,
  PLANNER_WEEKDAYS,
  getCycleForWeek,
} from '../data/plannerTemplate';
import {
  addDaysToIsoDate,
  createEmptyCommunicationChecklist,
  formatIsoDatePtBr,
  startNewPlannerCycle,
} from '../services/storage';
import { ProductCover } from '../components/ProductCover';

interface PlannerBonusViewProps {
  plan: PlannerPlan;
  initialWeekNumber?: number | null;
  onUpdatePlan: (next: PlannerPlan) => void;
  onOpenActivity: (activity: Activity, fromWeekNumber?: number | null) => void;
  onPrepareInvite: (draft: WhatsAppInviteDraft, fromWeekNumber: number) => void;
  onFindReflection: (query: string, contextLabel: string, fromWeekNumber: number) => void;
  onOpenReflection: (reflectionId: string, fromWeekNumber: number) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onBack: () => void;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function PlannerBonusView({
  plan,
  initialWeekNumber = null,
  onUpdatePlan,
  onOpenActivity,
  onPrepareInvite,
  onFindReflection,
  onOpenReflection,
  onSelectProduct,
  onBack,
}: PlannerBonusViewProps) {
  const [showSetup, setShowSetup] = useState<boolean>(
    !plan.config.configured && initialWeekNumber === null
  );
  const [selectedWeekNumber, setSelectedWeekNumber] = useState<number | null>(
    initialWeekNumber
  );
  const [expandedCycle, setExpandedCycle] = useState<number>(() => {
    const firstPending = plan.weeks.find((w) => !w.completed);
    return firstPending ? getCycleForWeek(firstPending.weekNumber).cycleNumber : 1;
  });
  const [toast, setToast] = useState<string | null>(null);

  // Setup form state
  const [setupCellName, setSetupCellName] = useState(plan.config.cellName);
  const [setupStartDate, setSetupStartDate] = useState(plan.config.startDate);
  const [setupWeekday, setSetupWeekday] = useState(plan.config.weekday || 'Quarta-feira');
  const [setupTime, setSetupTime] = useState(plan.config.defaultTime);
  const [setupLocation, setSetupLocation] = useState(plan.config.defaultLocation ?? '');

  // Week detail local state
  const [notesDraft, setNotesDraft] = useState<string>(() => {
    if (initialWeekNumber === null) return '';
    return plan.weeks.find((w) => w.weekNumber === initialWeekNumber)?.notes ?? '';
  });
  const [pickerMode, setPickerMode] = useState<'roteiro' | 'complementar' | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  // Special meeting modal state
  const [specialModal, setSpecialModal] = useState<{
    specialId: string;
    cycleNumber: number;
  } | null>(null);
  const [specialBrowseOpen, setSpecialBrowseOpen] = useState(false);
  const [specialReplaceWeek, setSpecialReplaceWeek] = useState<number>(1);
  const [specialExtraDate, setSpecialExtraDate] = useState<string>('');
  const [specialExtraTime, setSpecialExtraTime] = useState<string>(plan.config.defaultTime);

  const allRoteiros = useMemo(
    () => getPublishedActivitiesByCategory('roteiros-completos'),
    []
  );
  const allSpecials = useMemo(
    () => getPublishedActivitiesByCategory('encontros-especiais'),
    []
  );
  const recommendedProducts = useMemo(
    () =>
      PLANNER_RECOMMENDED_PRODUCT_IDS.map((id) => getActiveStoreProductById(id)).filter(
        (p): p is StoreProduct => Boolean(p)
      ),
    []
  );

  const completedWeeksCount = useMemo(
    () => plan.weeks.filter((w) => w.completed).length,
    [plan.weeks]
  );
  const remainingWeeksCount = 52 - completedWeeksCount;
  const progressPercent = Math.round((completedWeeksCount / 52) * 100);
  const completedExtrasCount = useMemo(
    () => plan.extraMeetings.filter((e) => e.completed).length,
    [plan.extraMeetings]
  );

  const nextPendingWeek = useMemo(
    () => plan.weeks.find((w) => !w.completed) ?? plan.weeks[0],
    [plan.weeks]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const openWeekDetail = (weekNumber: number) => {
    const found = plan.weeks.find((w) => w.weekNumber === weekNumber);
    setNotesDraft(found?.notes ?? '');
    setPickerMode(null);
    setPickerSearch('');
    setSelectedWeekNumber(weekNumber);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const updateSingleWeek = (
    weekNumber: number,
    updater: (week: PlannerWeekEntry) => PlannerWeekEntry
  ) => {
    const now = new Date().toISOString();
    const nextWeeks = plan.weeks.map((w) =>
      w.weekNumber === weekNumber ? { ...updater(w), updatedAt: now } : w
    );
    onUpdatePlan({ ...plan, weeks: nextWeeks });
  };

  const handleSaveSetup = (applySuggestedDates: boolean) => {
    const nextWeeks = plan.weeks.map((w) => {
      const nextDate =
        applySuggestedDates && setupStartDate
          ? addDaysToIsoDate(setupStartDate, (w.weekNumber - 1) * 7)
          : w.date;
      return {
        ...w,
        date: nextDate,
        time: setupTime || w.time || '',
        location: w.location || setupLocation.trim() || undefined,
      };
    });

    onUpdatePlan({
      ...plan,
      config: {
        ...plan.config,
        configured: true,
        cellName: setupCellName.trim(),
        startDate: setupStartDate,
        weekday: setupWeekday,
        defaultTime: setupTime,
        defaultLocation: setupLocation.trim() || undefined,
      },
      weeks: nextWeeks,
    });
    setShowSetup(false);
    showToast('Planejador anual atualizado.');
  };

  const handleAddSpecialAsExtra = () => {
    if (!specialModal) return;
    const entry: PlannerExtraMeeting = {
      id: `extra-${Date.now()}`,
      specialActivityId: specialModal.specialId,
      cycleNumber: specialModal.cycleNumber,
      date: specialExtraDate,
      time: specialExtraTime,
      status: 'planejado',
      completed: false,
      completedAt: null,
      notes: '',
    };
    onUpdatePlan({
      ...plan,
      extraMeetings: [...plan.extraMeetings, entry],
    });
    setSpecialModal(null);
    showToast('Encontro especial adicionado como encontro extra.');
  };

  const handleReplaceWeekWithSpecial = () => {
    if (!specialModal) return;
    const sp = getActivityById(specialModal.specialId);
    if (!sp) return;
    updateSingleWeek(specialReplaceWeek, (w) => ({
      ...w,
      activityId: sp.id,
      activityTitle: sp.title,
      theme: sp.title,
    }));
    setSpecialModal(null);
    showToast(`Semana ${String(specialReplaceWeek).padStart(2, '0')} atualizada com o encontro especial.`);
  };

  const handleToggleExtraCompleted = (extraId: string) => {
    const nextExtras = plan.extraMeetings.map((e) => {
      if (e.id !== extraId) return e;
      const nextCompleted = !e.completed;
      return {
        ...e,
        completed: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : null,
        status: (nextCompleted ? 'realizado' : 'planejado') as PlannerExtraMeeting['status'],
      };
    });
    onUpdatePlan({ ...plan, extraMeetings: nextExtras });
  };

  const handleRemoveExtra = (extraId: string) => {
    onUpdatePlan({
      ...plan,
      extraMeetings: plan.extraMeetings.filter((e) => e.id !== extraId),
    });
    showToast('Encontro extra removido.');
  };

  // =========================================================================
  // 1. INITIAL SETUP VIEW
  // =========================================================================
  if (showSetup) {
    return (
      <div className="min-h-screen bg-[#F5F3ED] pb-10">
        <section className="bg-[#183D30] text-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
            <button
              type="button"
              onClick={plan.config.configured ? () => setShowSetup(false) : onBack}
              className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{plan.config.configured ? 'Voltar ao planejador' : 'Voltar ao início'}</span>
            </button>
            <p className="text-xs font-semibold text-[#E7C98D]">Bônus 01 · Plano Premium</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Planejador Anual do Líder de Célula
            </h1>
            <p className="text-sm text-white/80 mt-1.5">
              Configure os dados da sua célula para preencher datas e convites automaticamente.
              Todos os campos são opcionais.
            </p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#17251E]/10 space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#17251E]">
                Nome da célula (opcional)
              </span>
              <input
                type="text"
                value={setupCellName}
                onChange={(e) => setSetupCellName(e.target.value)}
                placeholder="Ex.: Célula Videira"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#17251E]">Data de início</span>
                <input
                  type="date"
                  value={setupStartDate}
                  onChange={(e) => setSetupStartDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#17251E]">Dia da semana</span>
                <select
                  value={setupWeekday}
                  onChange={(e) => setSetupWeekday(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
                >
                  {PLANNER_WEEKDAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#17251E]">Horário padrão</span>
                <input
                  type="time"
                  value={setupTime}
                  onChange={(e) => setSetupTime(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#17251E]">
                Local padrão do encontro (opcional)
              </span>
              <input
                type="text"
                value={setupLocation}
                onChange={(e) => setSetupLocation(e.target.value)}
                placeholder="Ex.: Casa da Ana (Rua das Flores, 120)"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
              />
            </label>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => handleSaveSetup(true)}
                className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm transition-colors"
              >
                Salvar e organizar 52 semanas
              </button>
              {!plan.config.configured && (
                <button
                  type="button"
                  onClick={() => handleSaveSetup(false)}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] font-semibold text-sm transition-colors"
                >
                  Usar modelo padrão agora
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. INDIVIDUAL WEEK DETAIL VIEW
  // =========================================================================
  if (selectedWeekNumber !== null) {
    const week = plan.weeks.find((w) => w.weekNumber === selectedWeekNumber);
    if (!week) {
      setSelectedWeekNumber(null);
      return null;
    }

    const cycle = getCycleForWeek(week.weekNumber);
    const linkedActivity = getActivityById(week.activityId);
    const complementaryActivity = week.complementaryActivityId
      ? getActivityById(week.complementaryActivityId)
      : undefined;

    const handleToggleCompleted = () => {
      updateSingleWeek(week.weekNumber, (w) => {
        const nextCompleted = !w.completed;
        return {
          ...w,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
          status: nextCompleted ? 'realizado' : 'planejado',
        };
      });
    };

    const handleToggleChecklist = (key: keyof PlannerChecklistState) => {
      updateSingleWeek(week.weekNumber, (w) => ({
        ...w,
        checklist: {
          ...w.checklist,
          [key]: !w.checklist[key],
        },
      }));
    };

    const handleSaveNotes = () => {
      updateSingleWeek(week.weekNumber, (w) => ({ ...w, notes: notesDraft }));
      showToast('Anotações salvas.');
    };

    const handleRestoreOriginal = () => {
      const orig = getActivityById(week.originalActivityId);
      if (!orig) return;
      updateSingleWeek(week.weekNumber, (w) => ({
        ...w,
        activityId: orig.id,
        activityTitle: orig.title,
        theme: orig.title,
      }));
      showToast('Roteiro original restaurado.');
    };

    const handleDateChange = (newDate: string) => {
      updateSingleWeek(week.weekNumber, (w) => ({
        ...w,
        date: newDate,
        status: w.completed ? 'realizado' : newDate ? 'reagendado' : 'planejado',
      }));
    };

    const handleTimeChange = (newTime: string) => {
      updateSingleWeek(week.weekNumber, (w) => ({
        ...w,
        time: newTime,
      }));
    };

    const handleLocationChange = (newLocation: string) => {
      updateSingleWeek(week.weekNumber, (w) => ({
        ...w,
        location: newLocation,
      }));
    };

    const handleToggleCommunicationChecklist = (key: keyof PlannerCommunicationChecklist) => {
      updateSingleWeek(week.weekNumber, (w) => {
        const current = {
          ...createEmptyCommunicationChecklist(),
          ...(w.communicationChecklist ?? {}),
        };
        return {
          ...w,
          communicationChecklist: {
            ...current,
            [key]: !current[key],
          },
        };
      });
    };

    const buildWeekCommDraft = (
      actionLabel: string,
      suggestedMessageIds: string[]
    ): WhatsAppInviteDraft => ({
      cellName: plan.config.cellName || undefined,
      weekNumber: week.weekNumber,
      date: week.date ? formatIsoDatePtBr(week.date) : undefined,
      weekday: plan.config.weekday || undefined,
      time: week.time || plan.config.defaultTime || undefined,
      location: week.location || plan.config.defaultLocation || undefined,
      theme: linkedActivity?.title ?? week.activityTitle,
      reference: linkedActivity?.biblicalConnection.reference,
      material:
        linkedActivity && linkedActivity.materials.length > 0
          ? linkedActivity.materials.join(', ')
          : undefined,
      challenge: linkedActivity?.practicalApplication || undefined,
      suggestedMessageIds,
      actionLabel,
    });

    const commChecklist = {
      ...createEmptyCommunicationChecklist(),
      ...(week.communicationChecklist ?? {}),
    };

    const nextPendingAfterThis = plan.weeks.find(
      (w) => !w.completed && w.weekNumber !== week.weekNumber
    );

    const relatedReflections = getRelatedReflectionsForRoteiro(week.activityId, 3);

    const pickerList = (() => {
      const q = normalizeText(pickerSearch.trim());
      const source =
        pickerMode === 'roteiro'
          ? [...allRoteiros, ...allSpecials]
          : ACTIVITIES.filter((a) => a.categoryId !== 'roteiros-completos');
      if (!q) return source.slice(0, 30);
      return source
        .filter((a) =>
          normalizeText(`${a.title} ${a.shortDescription} ${a.biblicalConnection.reference}`).includes(
            q
          )
        )
        .slice(0, 30);
    })();

    return (
      <div className="min-h-screen bg-[#F5F3ED] pb-10">
        {/* Header */}
        <section className="bg-[#183D30] text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
            <button
              type="button"
              onClick={() => setSelectedWeekNumber(null)}
              className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao planejador</span>
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-2.5 py-1 rounded-lg bg-white/15 text-[#E7C98D] tabular-nums">
                Semana {String(week.weekNumber).padStart(2, '0')}
              </span>
              <span className="text-white/75">
                Ciclo {String(cycle.cycleNumber).padStart(2, '0')} · {cycle.theme}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide ${
                  week.completed
                    ? 'bg-[#DCEFE1] text-[#102D23]'
                    : week.status === 'reagendado'
                    ? 'bg-[#E7C98D] text-[#102D23]'
                    : 'bg-white/15 text-white'
                }`}
              >
                {week.completed
                  ? 'Realizado'
                  : week.status === 'reagendado'
                  ? 'Reagendado'
                  : 'Planejado'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2 leading-tight">
              {linkedActivity?.title ?? week.activityTitle}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-white/85">
              {week.date && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#C6A36A]" />
                  <span>{formatIsoDatePtBr(week.date)}</span>
                </span>
              )}
              {(week.time || plan.config.defaultTime) && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#C6A36A]" />
                  <span>{week.time || plan.config.defaultTime}</span>
                </span>
              )}
              {linkedActivity?.biblicalConnection.reference && (
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#C6A36A]" />
                  <span>{linkedActivity.biblicalConnection.reference}</span>
                </span>
              )}
            </div>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-[#102D23] text-white px-4 py-3 text-sm flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Primary Actions Card */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-4">
            {linkedActivity && (
              <div className="space-y-2">
                <p className="text-sm text-[#17251E]/85 leading-relaxed">
                  {linkedActivity.objective}
                </p>
                {linkedActivity.materials.length > 0 && (
                  <p className="text-xs text-[#52635A]">
                    <strong>Materiais:</strong> {linkedActivity.materials.join(' · ')}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {linkedActivity && (
                <button
                  type="button"
                  onClick={() => onOpenActivity(linkedActivity, week.weekNumber)}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Abrir roteiro completo</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleCompleted}
                className={`min-h-[48px] px-5 py-2.5 rounded-xl font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                  week.completed
                    ? 'bg-[#DCEFE1] text-[#102D23] hover:bg-[#CBE5D2]'
                    : 'bg-[#102D23] hover:bg-[#183D30] text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{week.completed ? 'Realizado (Desfazer)' : 'Marcar como realizado'}</span>
              </button>
            </div>

            {week.completed && nextPendingAfterThis && (
              <div className="rounded-xl bg-[#DCEFE1]/70 border border-[#287A50]/25 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#102D23]">
                <span>
                  Encontro concluído
                  {week.completedAt
                    ? ` em ${new Date(week.completedAt).toLocaleDateString('pt-BR')}`
                    : ''}
                  .
                </span>
                <button
                  type="button"
                  onClick={() => openWeekDetail(nextPendingAfterThis.weekNumber)}
                  className="font-display font-bold text-[#287A50] hover:underline inline-flex items-center gap-1"
                >
                  <span>
                    Ir para Semana {String(nextPendingAfterThis.weekNumber).padStart(2, '0')}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Comunicação do encontro (5 ações rápidas integradas ao Bônus 03) */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#102D23] inline-flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#287A50] shrink-0" />
                <span>Comunicação do encontro</span>
              </h2>
              <p className="text-xs text-[#52635A] mt-0.5">
                Escolha uma ação para abrir o editor de mensagens já preenchido com os dados desta
                semana.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  {
                    label: 'Enviar convite',
                    sub: 'Convite individual, grupo, curto ou temático',
                    ids: ['wpp-001', 'wpp-002', 'wpp-004', 'wpp-008'],
                  },
                  {
                    label: 'Preparar lembrete',
                    sub: '3 dias antes, véspera, manhã, materiais ou reagendamento',
                    ids: ['wpp-009', 'wpp-010', 'wpp-011', 'wpp-012', 'wpp-014', 'wpp-015'],
                  },
                  {
                    label: 'Agradecer após o encontro',
                    sub: 'Presença, resumo, desafio e próximo encontro',
                    ids: ['wpp-025', 'wpp-026', 'wpp-029', 'wpp-031', 'wpp-032'],
                  },
                  {
                    label: 'Acompanhar os membros',
                    sub: 'Visitantes, ausentes, cuidado e conversa',
                    ids: ['wpp-017', 'wpp-065', 'wpp-066', 'wpp-071'],
                  },
                  {
                    label: 'Organizar a equipe',
                    sub: 'Organização, responsabilidades, preparo e feedback',
                    ids: ['wpp-089', 'wpp-090', 'wpp-093', 'wpp-094'],
                  },
                ] as const
              ).map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() =>
                    onPrepareInvite(
                      buildWeekCommDraft(action.label, [...action.ids]),
                      week.weekNumber
                    )
                  }
                  className="min-h-[52px] px-3.5 py-3 rounded-xl bg-[#F5F3ED]/80 hover:bg-[#DCEFE1]/65 border border-[#17251E]/10 text-left flex items-center justify-between gap-2.5 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#102D23]">{action.label}</p>
                    <p className="text-[11px] text-[#52635A] truncate">{action.sub}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#287A50] shrink-0" />
                </button>
              ))}
            </div>

            {/* Fluxo semanal de comunicação (checklist opcional — não altera percentual de encontros) */}
            <div className="pt-3 border-t border-[#17251E]/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="font-display text-xs font-bold uppercase tracking-wide text-[#52635A]">
                  Fluxo de comunicação (opcional)
                </p>
                <span className="text-[11px] text-[#52635A]">Marcação manual</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    { key: 'convitePreparado', label: 'Convite preparado' },
                    { key: 'lembretePreparado', label: 'Lembrete preparado' },
                    { key: 'materiaisComunicados', label: 'Materiais comunicados' },
                    { key: 'agradecimentoPreparado', label: 'Agradecimento preparado' },
                    { key: 'desafioCompartilhado', label: 'Desafio da semana compartilhado' },
                  ] as const
                ).map((item) => {
                  const checked = commChecklist[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleToggleCommunicationChecklist(item.key)}
                      aria-pressed={checked}
                      className={`min-h-[42px] px-3 py-2 rounded-xl border text-left flex items-center gap-2.5 text-xs sm:text-sm transition-colors ${
                        checked
                          ? 'bg-[#DCEFE1]/70 border-[#287A50]/30 text-[#102D23] font-medium'
                          : 'bg-[#F5F3ED]/60 border-[#17251E]/10 text-[#17251E] hover:bg-[#F5F3ED]'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#287A50] text-white'
                            : 'bg-white border border-[#17251E]/25'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      <span className={checked ? 'line-through opacity-80' : ''}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Palavra complementar de 5 minutos (vinculada por ID real ao roteiro da semana) */}
          {relatedReflections.length > 0 && (
            <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[#102D23] inline-flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#287A50] shrink-0" />
                    <span>Palavra complementar de 5 minutos</span>
                  </h2>
                  <p className="text-xs text-[#52635A] mt-0.5">
                    Reflexões bíblicas curtas relacionadas ao tema desta semana.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onFindReflection(
                      linkedActivity?.title ?? week.activityTitle,
                      `Semana ${String(week.weekNumber).padStart(2, '0')} — ${
                        linkedActivity?.title ?? week.activityTitle
                      }`,
                      week.weekNumber
                    )
                  }
                  className="text-xs font-semibold text-[#287A50] hover:underline whitespace-nowrap shrink-0"
                >
                  Buscar outras
                </button>
              </div>

              <div className="space-y-2">
                {relatedReflections.map((refl) => (
                  <button
                    key={refl.id}
                    type="button"
                    onClick={() => onOpenReflection(refl.id, week.weekNumber)}
                    className="w-full rounded-xl bg-[#F5F3ED]/75 hover:bg-[#EAE6DC]/75 border border-[#17251E]/10 px-3.5 py-3 text-left flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#17251E] truncate">
                        {refl.title}
                      </p>
                      <p className="text-xs text-[#52635A] mt-0.5 truncate">
                        {refl.theme} · {refl.reference} · {refl.duration}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#287A50] shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Checklist de Preparação */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#102D23]">
                Checklist de preparação
              </h2>
              <span className="text-xs font-semibold text-[#52635A] tabular-nums">
                {
                  PLANNER_CHECKLIST_ITEMS.filter(
                    (i) => week.checklist[i.key as keyof PlannerChecklistState]
                  ).length
                }
                /{PLANNER_CHECKLIST_ITEMS.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PLANNER_CHECKLIST_ITEMS.map((item) => {
                const checked = week.checklist[item.key as keyof PlannerChecklistState];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleToggleChecklist(item.key as keyof PlannerChecklistState)}
                    aria-pressed={checked}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-2.5 text-sm transition-colors ${
                      checked
                        ? 'bg-[#DCEFE1]/70 border-[#287A50]/30 text-[#102D23] font-medium'
                        : 'bg-[#F5F3ED]/60 border-[#17251E]/10 text-[#17251E] hover:bg-[#F5F3ED]'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#287A50] text-white'
                          : 'bg-white border border-[#17251E]/25'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className={checked ? 'line-through opacity-80' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Minhas Anotações */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-3">
            <h2 className="font-display text-base font-bold text-[#102D23]">Minhas anotações</h2>
            <textarea
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              rows={4}
              placeholder="Anote aqui ideias, lembretes e adaptações para este encontro."
              className="w-full rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 p-3.5 text-sm text-[#17251E] placeholder:text-[#52635A]/70 focus:outline-none focus:ring-2 focus:ring-[#287A50]/35"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveNotes}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-xs sm:text-sm transition-colors"
              >
                Salvar anotações
              </button>
            </div>
          </section>

          {/* Personalização da Semana */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-4">
            <h2 className="font-display text-base font-bold text-[#102D23]">
              Personalizar esta semana
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#52635A]">Alterar data</span>
                <input
                  type="date"
                  value={week.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#52635A]">Alterar horário</span>
                <input
                  type="time"
                  value={week.time ?? ''}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E]"
                />
              </label>

              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-semibold text-[#52635A]">
                  Local do encontro (opcional)
                </span>
                <input
                  type="text"
                  value={week.location ?? ''}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  placeholder="Ex.: Casa da Ana (Rua das Flores, 120) ou Encontro Online"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E] placeholder:text-[#52635A]/65"
                />
              </label>
            </div>

            {complementaryActivity && (
              <div className="rounded-xl bg-[#F5E7CB]/50 border border-[#C6A36A]/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#8C6825]">
                    Atividade complementar vinculada
                  </p>
                  <p className="font-display text-sm font-bold text-[#102D23] truncate">
                    {complementaryActivity.title}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenActivity(complementaryActivity, week.weekNumber)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#183D30] text-white text-xs font-semibold"
                  >
                    Abrir atividade
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSingleWeek(week.weekNumber, (w) => ({
                        ...w,
                        complementaryActivityId: null,
                      }));
                      showToast('Atividade complementar removida.');
                    }}
                    aria-label="Remover atividade complementar"
                    className="min-h-[38px] min-w-[38px] rounded-lg bg-white text-[#52635A] hover:text-red-600 flex items-center justify-center border border-[#17251E]/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickerMode(pickerMode === 'roteiro' ? null : 'roteiro');
                  setPickerSearch('');
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4 text-[#287A50]" />
                <span>Substituir roteiro</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPickerMode(pickerMode === 'complementar' ? null : 'complementar');
                  setPickerSearch('');
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-[#287A50]" />
                <span>Vincular atividade complementar</span>
              </button>

              {week.activityId !== week.originalActivityId && (
                <button
                  type="button"
                  onClick={handleRestoreOriginal}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F5E7CB]/70 hover:bg-[#F5E7CB] text-[#102D23] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restaurar original</span>
                </button>
              )}
            </div>

            {pickerMode && (
              <div className="rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-display text-xs font-bold text-[#102D23]">
                    {pickerMode === 'roteiro'
                      ? 'Escolher outro roteiro ou encontro especial'
                      : 'Escolher atividade complementar do acervo'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPickerMode(null)}
                    className="p-1 rounded-lg text-[#52635A] hover:bg-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="Buscar por título ou referência..."
                    className="w-full min-h-[40px] pl-9 pr-3 rounded-lg bg-white border border-[#17251E]/12 text-xs sm:text-sm"
                  />
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1.5">
                  {pickerList.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (pickerMode === 'roteiro') {
                          updateSingleWeek(week.weekNumber, (w) => ({
                            ...w,
                            activityId: item.id,
                            activityTitle: item.title,
                            theme: item.title,
                          }));
                          showToast('Roteiro da semana substituído.');
                        } else {
                          updateSingleWeek(week.weekNumber, (w) => ({
                            ...w,
                            complementaryActivityId: item.id,
                          }));
                          showToast('Atividade complementar vinculada.');
                        }
                        setPickerMode(null);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-lg bg-white hover:bg-[#DCEFE1]/60 border border-[#17251E]/8 transition-colors"
                    >
                      <p className="font-display text-xs sm:text-sm font-bold text-[#102D23]">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#52635A]">
                        {item.duration} · {item.biblicalConnection.reference}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. ANNUAL PLANNER OVERVIEW (12 CYCLES / 52 WEEKS)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F5F3ED] pb-10">
      {/* Hero */}
      <section className="bg-[#183D30] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao início</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5 text-[#E7C98D]" />
              <span>Configurar célula</span>
            </button>
          </div>

          <p className="text-xs font-semibold text-[#E7C98D]">Bônus 01 · Plano Premium</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Planejador Anual do Líder de Célula
          </h1>
          <p className="text-sm sm:text-base text-white/80 mt-1.5 max-w-2xl">
            {plan.config.cellName
              ? `${plan.config.cellName} · 52 semanas organizadas em 12 ciclos temáticos.`
              : '52 semanas de encontros organizados para facilitar sua liderança durante todo o ano.'}
          </p>

          {/* Progress Bar */}
          <div className="mt-5 rounded-2xl bg-[#102D23] border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[#E7C98D] tabular-nums">
                {completedWeeksCount} de 52 semanas realizadas ({progressPercent}%)
              </span>
              <span className="text-white/75 tabular-nums">
                {remainingWeeksCount} restantes
                {completedExtrasCount > 0 ? ` · ${completedExtrasCount} extras` : ''}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#287A50] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {nextPendingWeek && (
              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs text-white/85 truncate">
                  Próximo encontro:{' '}
                  <strong className="text-white">
                    Semana {String(nextPendingWeek.weekNumber).padStart(2, '0')} —{' '}
                    {nextPendingWeek.activityTitle}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={() => openWeekDetail(nextPendingWeek.weekNumber)}
                  className="self-start sm:self-auto min-h-[38px] px-4 py-1.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs font-display font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>Abrir semana</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {toast && (
          <div
            role="status"
            className="rounded-xl bg-[#102D23] text-white px-4 py-3 text-sm flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* 12 Collapsible Cycles */}
        <div className="space-y-3">
          {PLANNER_CYCLES.map((cycle) => {
            const isOpen = expandedCycle === cycle.cycleNumber;
            const [startWeek, endWeek] = cycle.weekRange;
            const cycleWeeks = plan.weeks.filter(
              (w) => w.weekNumber >= startWeek && w.weekNumber <= endWeek
            );
            const doneInCycle = cycleWeeks.filter((w) => w.completed).length;
            const suggestedSpecial =
              cycle.suggestedSpecialIds.length > 0
                ? getActivityById(cycle.suggestedSpecialIds[0])
                : undefined;
            const cycleExtras = plan.extraMeetings.filter(
              (e) => e.cycleNumber === cycle.cycleNumber
            );

            return (
              <section
                key={cycle.cycleNumber}
                className="bg-white rounded-2xl border border-[#17251E]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedCycle(isOpen ? 0 : cycle.cycleNumber)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-[#F5F3ED]/60 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#287A50] tabular-nums">
                      Ciclo {String(cycle.cycleNumber).padStart(2, '0')} · Semanas{' '}
                      {String(startWeek).padStart(2, '0')}–
                      {String(endWeek).padStart(2, '0')}
                    </p>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#102D23] mt-0.5">
                      {cycle.theme}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-[#52635A] tabular-nums">
                      {doneInCycle}/{cycleWeeks.length}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-[#52635A]" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#52635A]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 space-y-2.5 border-t border-[#17251E]/8">
                    {cycleWeeks.map((w) => (
                      <button
                        key={w.weekNumber}
                        type="button"
                        onClick={() => openWeekDetail(w.weekNumber)}
                        className={`w-full rounded-xl p-3.5 border text-left flex items-center justify-between gap-3 transition-colors ${
                          w.completed
                            ? 'bg-[#DCEFE1]/45 border-[#287A50]/25'
                            : 'bg-[#F5F3ED]/65 hover:bg-[#EAE6DC]/70 border-[#17251E]/10'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-display font-bold shrink-0 tabular-nums ${
                              w.completed
                                ? 'bg-[#287A50] text-white'
                                : 'bg-white text-[#183D30] border border-[#17251E]/12'
                            }`}
                          >
                            {w.completed ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              String(w.weekNumber).padStart(2, '0')
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-[#17251E] truncate">
                              {w.activityTitle}
                            </p>
                            <p className="text-xs text-[#52635A] mt-0.5">
                              {w.date ? formatIsoDatePtBr(w.date) : 'Data a definir'}
                              {w.time ? ` · ${w.time}` : ''}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#52635A] shrink-0" />
                      </button>
                    ))}

                    {/* Extra Special Meetings in this Cycle */}
                    {cycleExtras.map((extra) => {
                      const sp = getActivityById(extra.specialActivityId);
                      if (!sp) return null;
                      return (
                        <div
                          key={extra.id}
                          className="rounded-xl p-3.5 bg-[#F5E7CB]/50 border border-[#C6A36A]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase text-[#8C6825]">
                              Encontro especial extra
                            </p>
                            <p className="font-display text-sm font-bold text-[#102D23] truncate">
                              {sp.title}
                            </p>
                            {extra.date && (
                              <p className="text-xs text-[#52635A]">
                                {formatIsoDatePtBr(extra.date)}
                                {extra.time ? ` · ${extra.time}` : ''}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onOpenActivity(sp, null)}
                              className="min-h-[36px] px-3 py-1 rounded-lg bg-[#183D30] text-white text-xs font-semibold"
                            >
                              Abrir
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleExtraCompleted(extra.id)}
                              className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold ${
                                extra.completed
                                  ? 'bg-[#287A50] text-white'
                                  : 'bg-white border border-[#17251E]/15 text-[#17251E]'
                              }`}
                            >
                              {extra.completed ? 'Realizado' : 'Concluir'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveExtra(extra.id)}
                              aria-label="Remover encontro extra"
                              className="min-h-[36px] min-w-[36px] rounded-lg bg-white border border-[#17251E]/15 text-[#52635A] hover:text-red-600 flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Suggested Special Meeting */}
                    {suggestedSpecial && (
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F5F3ED] px-3.5 py-2.5 text-xs">
                        <span className="text-[#52635A]">
                          Sugestão especial:{' '}
                          <strong className="text-[#102D23]">{suggestedSpecial.title}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSpecialReplaceWeek(endWeek);
                            setSpecialExtraDate('');
                            setSpecialExtraTime(plan.config.defaultTime);
                            setSpecialModal({
                              specialId: suggestedSpecial.id,
                              cycleNumber: cycle.cycleNumber,
                            });
                          }}
                          className="font-display font-bold text-[#287A50] hover:underline"
                        >
                          Adicionar ao ciclo
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Add any special meeting + Start New Cycle */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSpecialBrowseOpen((v) => !v)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#17251E]/12 hover:bg-[#EAE6DC] text-[#183D30] text-xs sm:text-sm font-display font-semibold inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#C6A36A]" />
            <span>Adicionar encontro especial</span>
          </button>

          {completedWeeksCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onUpdatePlan(startNewPlannerCycle(plan));
                setShowSetup(true);
                showToast('Ciclo anterior salvo no histórico. Novo ciclo iniciado.');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#17251E]/12 hover:bg-[#EAE6DC] text-[#52635A] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Iniciar novo ciclo anual</span>
            </button>
          )}
        </section>

        {specialBrowseOpen && (
          <section className="bg-white rounded-2xl p-4 border border-[#17251E]/10 space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold text-[#102D23]">
                Escolher encontro especial ({allSpecials.length})
              </p>
              <button
                type="button"
                onClick={() => setSpecialBrowseOpen(false)}
                className="p-1 text-[#52635A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
              {allSpecials.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    setSpecialBrowseOpen(false);
                    setSpecialReplaceWeek(nextPendingWeek?.weekNumber ?? 1);
                    setSpecialModal({
                      specialId: sp.id,
                      cycleNumber: expandedCycle || 1,
                    });
                  }}
                  className="text-left px-3 py-2.5 rounded-xl bg-[#F5F3ED] hover:bg-[#DCEFE1]/65 text-xs sm:text-sm font-semibold text-[#17251E]"
                >
                  {sp.title}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Cycle History */}
        {plan.history.length > 0 && (
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#102D23]">
              Histórico de ciclos anteriores
            </h2>
            {plan.history.map((h) => (
              <div
                key={h.cycleId}
                className="text-xs text-[#52635A] flex items-center justify-between border-t border-[#17251E]/8 pt-2"
              >
                <span>
                  <strong className="text-[#17251E]">{h.cellName}</strong> · Concluído em{' '}
                  {new Date(h.completedAt).toLocaleDateString('pt-BR')}
                </span>
                <span className="tabular-nums font-semibold text-[#287A50]">
                  {h.completedWeeks}/52 semanas
                </span>
              </div>
            ))}
          </section>
        )}

        {/* Discrete Store Section: Amplie seu planejamento ministerial (Section 10) */}
        {recommendedProducts.length > 0 && (
          <section className="rounded-2xl bg-[#F5E7CB]/65 border border-[#C6A36A]/60 p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#183D30]">Loja do Líder</p>
              <h2 className="font-display text-lg font-extrabold text-[#102D23]">
                Amplie seu planejamento ministerial
              </h2>
              <p className="text-xs sm:text-sm text-[#17251E]/85 leading-relaxed">
                Amplie seu planejamento ministerial com ferramentas para desenvolver colaboradores,
                organizar responsabilidades e preparar novas etapas da sua célula.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {recommendedProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-xl p-4 border border-[#C6A36A]/45 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                >
                  <ProductCover product={product} compact />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#102D23] leading-snug">
                      {product.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#52635A] leading-relaxed">
                      {product.shortBenefit}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-base font-extrabold text-[#102D23] tabular-nums">
                        {product.priceFormatted}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>Desbloquear recurso</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="text-center text-xs text-[#52635A] pb-2">
          Seus dados, datas, anotações e progresso do planejador são salvos localmente neste
          dispositivo.
        </p>
      </div>

      {/* Modal: Add Special Meeting */}
      {specialModal &&
        (() => {
          const specialAct = getActivityById(specialModal.specialId);
          if (!specialAct) return null;
          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-[#102D23]/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
              onClick={() => setSpecialModal(null)}
            >
              <div
                className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#287A50]">Encontro Especial</p>
                    <h3 className="font-display text-lg font-bold text-[#102D23]">
                      {specialAct.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSpecialModal(null)}
                    className="p-1 text-[#52635A]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 border-t border-[#17251E]/10 pt-3">
                  <p className="text-xs font-bold text-[#102D23]">
                    Opção 1: Adicionar como encontro extra
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={specialExtraDate}
                      onChange={(e) => setSpecialExtraDate(e.target.value)}
                      className="min-h-[42px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-xs"
                    />
                    <input
                      type="time"
                      value={specialExtraTime}
                      onChange={(e) => setSpecialExtraTime(e.target.value)}
                      className="min-h-[42px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSpecialAsExtra}
                    className="w-full min-h-[44px] rounded-xl bg-[#287A50] text-white font-display font-semibold text-xs sm:text-sm"
                  >
                    Adicionar como encontro extra
                  </button>
                </div>

                <div className="space-y-3 border-t border-[#17251E]/10 pt-3">
                  <p className="text-xs font-bold text-[#102D23]">
                    Opção 2: Substituir uma semana do ciclo
                  </p>
                  <select
                    value={specialReplaceWeek}
                    onChange={(e) => setSpecialReplaceWeek(Number(e.target.value))}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-xs sm:text-sm"
                  >
                    {plan.weeks.map((w) => (
                      <option key={w.weekNumber} value={w.weekNumber}>
                        Semana {String(w.weekNumber).padStart(2, '0')} — {w.activityTitle}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleReplaceWeekWithSpecial}
                    className="w-full min-h-[44px] rounded-xl bg-[#183D30] text-white font-display font-semibold text-xs sm:text-sm"
                  >
                    Substituir semana selecionada
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
