import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarDays,
  CalendarHeart,
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  HandHeart,
  Heart,
  HeartHandshake,
  History,
  Mail,
  MessageCircle,
  PartyPopper,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  BIBLICAL_REFLECTIONS,
  WHATSAPP_MESSAGES,
  getWhatsAppMessageById,
} from '../data';
import type {
  BiblicalReflection,
  FavoriteRecord,
  WhatsAppInviteDraft,
  WhatsAppMessage,
  WhatsAppRecentRecord,
} from '../types/acervo';
import {
  isItemFavorited,
  loadRecentWhatsAppMessages,
  recordRecentWhatsAppMessage,
} from '../services/storage';
import { copyTextToClipboard, formatReflectionForShare } from '../services/share';

interface WhatsAppBonusViewProps {
  favorites: FavoriteRecord[];
  onToggleFavorite: (messageId: string) => void;
  onOpenStoreTab: () => void;
  onOpenPlanner: () => void;
  onBack: () => void;
  backLabel?: string;
  inviteDraft?: WhatsAppInviteDraft | null;
}

interface CategoryStyle {
  name: string;
  bg: string;
  text: string;
  icon:
    | 'Mail'
    | 'Bell'
    | 'UserPlus'
    | 'HeartHandshake'
    | 'Sun'
    | 'BookOpen'
    | 'Heart'
    | 'PartyPopper'
    | 'HandHeart'
    | 'Users'
    | 'CalendarHeart'
    | 'ClipboardList';
}

const OFFICIAL_CATEGORIES: CategoryStyle[] = [
  { name: 'Convites para células', bg: '#DCEFE1', text: '#22623C', icon: 'Mail' },
  { name: 'Lembretes de encontros', bg: '#F9EDBD', text: '#80600F', icon: 'Bell' },
  { name: 'Boas-vindas e visitantes', bg: '#DCECFB', text: '#19548B', icon: 'UserPlus' },
  { name: 'Agradecimentos pós-célula', bg: '#F8DFE7', text: '#A13B61', icon: 'HeartHandshake' },
  { name: 'Bom dia e início da semana', bg: '#FCE7CB', text: '#95500F', icon: 'Sun' },
  { name: 'Fé e encorajamento', bg: '#E8DFF7', text: '#614090', icon: 'BookOpen' },
  { name: 'Oração e intercessão', bg: '#D5EBE8', text: '#17635D', icon: 'Heart' },
  { name: 'Aniversários e celebrações', bg: '#F9DDD5', text: '#9C4933', icon: 'PartyPopper' },
  { name: 'Cuidado e acompanhamento', bg: '#DFE4F8', text: '#414F94', icon: 'HandHeart' },
  { name: 'Comunhão e engajamento', bg: '#DCEFE1', text: '#22623C', icon: 'Users' },
  { name: 'Encontros especiais', bg: '#F5E7CB', text: '#80600F', icon: 'CalendarHeart' },
  { name: 'Liderança e organização', bg: '#DCEFE1', text: '#183D30', icon: 'ClipboardList' },
];

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  Convite: 'Convites para células',
  Lembrete: 'Lembretes de encontros',
  Acolhimento: 'Boas-vindas e visitantes',
  Aniversário: 'Aniversários e celebrações',
  Encorajamento: 'Fé e encorajamento',
};

const FIELD_METADATA: Record<string, { label: string; placeholder: string }> = {
  nome: { label: 'Nome do destinatário', placeholder: 'Ex.: Mariana' },
  celula: { label: 'Nome da célula', placeholder: 'Ex.: Célula Videira' },
  lider: { label: 'Nome do líder', placeholder: 'Ex.: Lucas' },
  igreja: { label: 'Nome da igreja', placeholder: 'Ex.: Igreja Esperança' },
  data: { label: 'Data do encontro', placeholder: 'Ex.: quarta-feira, 15/05' },
  dia: { label: 'Dia da semana', placeholder: 'Ex.: Quarta-feira' },
  horario: { label: 'Horário', placeholder: 'Ex.: 20h' },
  local: { label: 'Local ou endereço', placeholder: 'Ex.: Casa da Ana (Rua das Flores, 120)' },
  tema: { label: 'Tema do encontro', placeholder: 'Ex.: Firmados na Graça' },
  referencia: { label: 'Referência bíblica', placeholder: 'Ex.: Efésios 2:1–10' },
  evento: { label: 'Nome do evento', placeholder: 'Ex.: Noite dos Amigos' },
  atividade: { label: 'Nome da atividade', placeholder: 'Ex.: Café de Comunhão' },
  desafio: { label: 'Desafio da semana', placeholder: 'Ex.: Enviar uma mensagem de cuidado a alguém' },
  link: { label: 'Link do encontro', placeholder: 'Ex.: https://meet.google.com/...' },
  material: { label: 'Material necessário', placeholder: 'Ex.: Bíblia e caneta' },
  motivo: { label: 'Motivo de oração (autorizado)', placeholder: 'Ex.: Pelas famílias da nossa célula' },
  nova_data: { label: 'Nova data', placeholder: 'Ex.: quinta-feira, 16/05' },
  novo_horario: { label: 'Novo horário', placeholder: 'Ex.: 19h30' },
  responsabilidade: { label: 'Responsabilidade combinada', placeholder: 'Ex.: Recepção e café' },
  conquista: { label: 'Conquista compartilhada', placeholder: 'Ex.: conclusão do curso' },
  prazo: { label: 'Prazo combinado', placeholder: 'Ex.: terça-feira às 18h' },
};

function renderCategoryIcon(iconName: CategoryStyle['icon'], className = 'w-4 h-4') {
  switch (iconName) {
    case 'Mail':
      return <Mail className={className} />;
    case 'Bell':
      return <Bell className={className} />;
    case 'UserPlus':
      return <UserPlus className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'Sun':
      return <Sun className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'PartyPopper':
      return <PartyPopper className={className} />;
    case 'HandHeart':
      return <HandHeart className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'CalendarHeart':
      return <CalendarHeart className={className} />;
    case 'ClipboardList':
      return <ClipboardList className={className} />;
  }
}

function getCategoryStyle(category: string): CategoryStyle {
  const mapped = LEGACY_CATEGORY_MAP[category] ?? category;
  return (
    OFFICIAL_CATEGORIES.find((c) => c.name === mapped) ?? {
      name: category,
      bg: '#DCEFE1',
      text: '#183D30',
      icon: 'Mail',
    }
  );
}

function matchesCategory(messageCategory: string, selected: string): boolean {
  if (selected === 'Todas') return true;
  if (messageCategory === selected) return true;
  return LEGACY_CATEGORY_MAP[messageCategory] === selected;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function extractTemplateFields(text: string): string[] {
  const matches = text.match(/\{\{([a-z0-9_]+)\}\}/g) ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const token of matches) {
    const key = token.slice(2, -2);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  return out;
}

/** Converts editorial **bold** syntax into WhatsApp *bold* syntax. */
function convertEditorialBoldToWhatsApp(text: string): string {
  return text.replace(/\*\*([^*\n]+)\*\*/g, '*$1*');
}

function applyFieldsToTemplate(template: string, values: Record<string, string>): string {
  let result = template.replace(/\{\{([a-z0-9_]+)\}\}/g, (match, key: string) => {
    const val = (values[key] ?? '').trim();
    return val.length > 0 ? val : match;
  });
  result = convertEditorialBoldToWhatsApp(result);
  return result;
}

function removeUnfilledPlaceholderLines(text: string): string {
  return text
    .split('\n')
    .filter((line) => !/\{\{[a-z0-9_]+\}\}/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildInitialFieldValues(draft: WhatsAppInviteDraft | null): Record<string, string> {
  if (!draft) return {};
  const map: Record<string, string> = {};
  if (draft.cellName?.trim()) map.celula = draft.cellName.trim();
  if (draft.date?.trim()) map.data = draft.date.trim();
  if (draft.weekday?.trim()) map.dia = draft.weekday.trim();
  if (draft.time?.trim()) map.horario = draft.time.trim();
  if (draft.location?.trim()) map.local = draft.location.trim();
  if (draft.theme?.trim()) map.tema = draft.theme.trim();
  if (draft.reference?.trim()) map.referencia = draft.reference.trim();
  if (draft.material?.trim()) map.material = draft.material.trim();
  if (draft.challenge?.trim()) map.desafio = draft.challenge.trim();
  if (draft.eventName?.trim()) map.evento = draft.eventName.trim();
  return map;
}

function formatMessagePreview(text: string): string {
  const firstLines = text
    .replace(/\*\*/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(' ');
  return firstLines.length > 125 ? `${firstLines.slice(0, 122)}...` : firstLines;
}

export function WhatsAppBonusView({
  favorites,
  onToggleFavorite,
  onOpenStoreTab,
  onOpenPlanner,
  onBack,
  backLabel = 'Voltar ao início',
  inviteDraft = null,
}: WhatsAppBonusViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleLimit, setVisibleLimit] = useState<number>(16);
  const [recentRecords, setRecentRecords] = useState<WhatsAppRecentRecord[]>(() =>
    loadRecentWhatsAppMessages()
  );
  const [toast, setToast] = useState<string | null>(null);

  // Active message editor state
  const [activeMessageId, setActiveMessageId] = useState<string | null>(
    inviteDraft?.initialMessageId ?? null
  );
  const [openedDirectly, setOpenedDirectly] = useState<boolean>(
    Boolean(inviteDraft?.initialMessageId)
  );
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() =>
    buildInitialFieldValues(inviteDraft)
  );
  const [customText, setCustomText] = useState<string | null>(null);

  // Secondary reflection picker inside editor (Section 13)
  const [reflectionPickerOpen, setReflectionPickerOpen] = useState<boolean>(false);
  const [reflectionSearch, setReflectionSearch] = useState<string>('');

  useEffect(() => {
    if (inviteDraft) {
      setFieldValues(buildInitialFieldValues(inviteDraft));
      setCustomText(null);
      if (inviteDraft.initialMessageId) {
        setActiveMessageId(inviteDraft.initialMessageId);
        setOpenedDirectly(true);
      }
    }
  }, [inviteDraft]);

  const activeMessage = useMemo(
    () => (activeMessageId ? getWhatsAppMessageById(activeMessageId) ?? null : null),
    [activeMessageId]
  );

  const activeFields = useMemo(
    () => (activeMessage ? extractTemplateFields(activeMessage.text) : []),
    [activeMessage]
  );

  const generatedText = useMemo(() => {
    if (!activeMessage) return '';
    return applyFieldsToTemplate(activeMessage.text, fieldValues);
  }, [activeMessage, fieldValues]);

  const finalText = customText !== null ? customText : generatedText;

  const unfilledTokens = useMemo(() => {
    const matches = finalText.match(/\{\{([a-z0-9_]+)\}\}/g) ?? [];
    return Array.from(new Set(matches.map((m) => m.slice(2, -2))));
  }, [finalText]);

  const suggestedMessages = useMemo(() => {
    if (!inviteDraft?.suggestedMessageIds || inviteDraft.suggestedMessageIds.length === 0) {
      return [];
    }
    return inviteDraft.suggestedMessageIds
      .map((id) => getWhatsAppMessageById(id))
      .filter((m): m is WhatsAppMessage => Boolean(m));
  }, [inviteDraft]);

  const favoriteMessages = useMemo(() => {
    return favorites
      .filter((f) => f.kind === 'whatsapp')
      .map((f) => getWhatsAppMessageById(f.id))
      .filter((m): m is WhatsAppMessage => Boolean(m));
  }, [favorites]);

  const recentMessages = useMemo(() => {
    return recentRecords
      .map((rec) => getWhatsAppMessageById(rec.id))
      .filter((m): m is WhatsAppMessage => Boolean(m));
  }, [recentRecords]);

  const filteredMessages = useMemo(() => {
    const base = WHATSAPP_MESSAGES.filter((m) => matchesCategory(m.category, selectedCategory));
    const q = normalizeText(searchQuery.trim());
    if (!q) return base;
    const words = q.split(/\s+/).filter((w) => w.length >= 2);
    if (words.length === 0) return base;

    return base.filter((m) => {
      const hay = normalizeText(
        `${m.title} ${m.category} ${m.whenToSend} ${(m.keywords ?? []).join(' ')} ${m.text}`
      );
      return words.every((w) => hay.includes(w));
    });
  }, [selectedCategory, searchQuery]);

  const displayedMessages = useMemo(() => {
    if (selectedCategory !== 'Todas' || searchQuery.trim().length > 0) {
      return filteredMessages;
    }
    return filteredMessages.slice(0, visibleLimit);
  }, [filteredMessages, selectedCategory, searchQuery, visibleLimit]);

  const filteredReflections = useMemo(() => {
    const q = normalizeText(reflectionSearch.trim());
    if (!q) return BIBLICAL_REFLECTIONS.slice(0, 12);
    const words = q.split(/\s+/).filter((w) => w.length >= 2);
    return BIBLICAL_REFLECTIONS.filter((r) => {
      const hay = normalizeText(
        `${r.title} ${r.theme} ${r.reference} ${(r.keywords ?? []).join(' ')}`
      );
      return words.every((w) => hay.includes(w));
    }).slice(0, 15);
  }, [reflectionSearch]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const openEditor = (message: WhatsAppMessage, direct = false) => {
    setActiveMessageId(message.id);
    setOpenedDirectly(direct);
    setCustomText(null);
    setReflectionPickerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const closeEditor = () => {
    if (openedDirectly) {
      onBack();
      return;
    }
    setActiveMessageId(null);
    setCustomText(null);
    setReflectionPickerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleFieldChange = (fieldKey: string, value: string) => {
    const nextValues = { ...fieldValues, [fieldKey]: value };
    setFieldValues(nextValues);
    setCustomText(null);
  };

  const handleRemoveEmptyPlaceholders = () => {
    const cleaned = removeUnfilledPlaceholderLines(finalText);
    setCustomText(cleaned);
    showToast('Trechos vazios removidos da mensagem.');
  };

  const handleRestoreOriginal = () => {
    setCustomText(null);
    setFieldValues(buildInitialFieldValues(inviteDraft));
    showToast('Modelo original restaurado.');
  };

  const handleAppendReflection = (reflection: BiblicalReflection, mode: 'short' | 'full') => {
    const snippet =
      mode === 'short'
        ? [
            `📖 *Reflexão (${reflection.reference}):*`,
            reflection.reflectionQuestion ?? reflection.practicalApplication,
          ].join('\n')
        : formatReflectionForShare(reflection);

    const next = `${finalText.trim()}\n\n${snippet}`;
    setCustomText(next);
    setReflectionPickerOpen(false);
    showToast(
      mode === 'short'
        ? 'Pergunta e referência bíblica adicionadas.'
        : 'Reflexão bíblica completa adicionada.'
    );
  };

  const handleCopyFinal = async () => {
    if (!activeMessage) return;
    const textToUse = convertEditorialBoldToWhatsApp(finalText.trim());
    const ok = await copyTextToClipboard(textToUse);
    if (ok) {
      setRecentRecords(recordRecentWhatsAppMessage(activeMessage.id));
      showToast('Mensagem copiada! Agora é só colar no WhatsApp.');
    } else {
      showToast('Não foi possível copiar a mensagem.');
    }
  };

  const handleOpenWhatsApp = () => {
    if (!activeMessage) return;
    if (unfilledTokens.length > 0) {
      showToast('Preencha os campos pendentes ou remova os trechos vazios antes de enviar.');
      return;
    }
    const textToUse = convertEditorialBoldToWhatsApp(finalText.trim());
    setRecentRecords(recordRecentWhatsAppMessage(activeMessage.id));
    const url = `https://wa.me/?text=${encodeURIComponent(textToUse)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // =========================================================================
  // PERSONALIZATION EDITOR VIEW (Section 7)
  // =========================================================================
  if (activeMessage) {
    const saved = isItemFavorited(favorites, activeMessage.id, 'whatsapp');
    const style = getCategoryStyle(activeMessage.category);

    return (
      <div className="min-h-screen bg-[#F5F3ED] pb-10">
        <div className="bg-[#183D30] text-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={closeEditor}
              className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{openedDirectly ? backLabel : 'Voltar às mensagens'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(activeMessage.id)}
              aria-label={saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
              aria-pressed={saved}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                saved ? 'bg-[#287A50] text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? '#FFFFFF' : 'none'} />
              <span>{saved ? 'Favoritada' : 'Favoritar'}</span>
            </button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-[#102D23] text-white px-4 py-3 text-sm flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-[#C6A36A] shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Header Card */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: style.bg, color: style.text }}
              >
                {renderCategoryIcon(style.icon, 'w-3.5 h-3.5')}
                <span>{style.name}</span>
              </span>
              {typeof activeMessage.editorialNumber === 'number' && (
                <span className="text-xs font-medium text-[#52635A] tabular-nums">
                  #{String(activeMessage.editorialNumber).padStart(3, '0')}
                </span>
              )}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#17251E]">
              {activeMessage.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#52635A]">{activeMessage.whenToSend}</p>
          </section>

          {/* Personalizable Fields (Only those used in this message) */}
          {activeFields.length > 0 && (
            <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm sm:text-base font-bold text-[#102D23]">
                    Personalizar campos
                  </h2>
                  <p className="text-xs text-[#52635A]">
                    Preencha abaixo para atualizar a prévia automaticamente.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeFields.map((fieldKey) => {
                  const meta = FIELD_METADATA[fieldKey] ?? {
                    label: fieldKey,
                    placeholder: `Informe ${fieldKey}`,
                  };
                  return (
                    <label key={fieldKey} className="block space-y-1">
                      <span className="text-xs font-semibold text-[#17251E]">{meta.label}</span>
                      <input
                        type="text"
                        value={fieldValues[fieldKey] ?? ''}
                        onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                        placeholder={meta.placeholder}
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 text-sm text-[#17251E] placeholder:text-[#52635A]/65 focus:outline-none focus:ring-2 focus:ring-[#287A50]/35"
                      />
                    </label>
                  );
                })}
              </div>
            </section>
          )}

          {/* Unfilled placeholder warning */}
          {unfilledTokens.length > 0 && (
            <div className="rounded-xl bg-[#F9EDBD]/75 border border-[#C6A36A]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#80600F]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Campos ainda não preenchidos:{' '}
                    {unfilledTokens.map((t) => FIELD_METADATA[t]?.label ?? t).join(', ')}.
                  </p>
                  <p className="text-xs opacity-90 mt-0.5">
                    Preencha os campos acima ou remova os trechos vazios antes de enviar.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveEmptyPlaceholders}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#80600F] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Remover trechos vazios
              </button>
            </div>
          )}

          {/* Live Messaging Preview (inspired by chat apps, no brand logos) */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#102D23]">
                Prévia da mensagem
              </h2>
              <span className="text-[11px] font-medium text-[#52635A]">
                Atualizada em tempo real
              </span>
            </div>

            <div className="rounded-2xl bg-[#EFECE4] p-4 border border-[#17251E]/8">
              <div className="bg-[#DCEFE1] rounded-2xl rounded-tr-sm p-4 shadow-xs max-w-xl ml-auto border border-[#287A50]/15">
                <p className="text-sm sm:text-[15px] text-[#17251E] leading-relaxed whitespace-pre-line break-words">
                  {finalText}
                </p>
                <p className="text-[11px] text-[#52635A] text-right mt-2">Prévia pronta</p>
              </div>
            </div>
          </section>

          {/* Full Free Text Editor + Restore + Reflection Add-on */}
          <section className="bg-white rounded-2xl p-5 border border-[#17251E]/10 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#102D23]">
                Editar texto completo
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReflectionPickerOpen((v) => !v)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F5E7CB]/70 hover:bg-[#F5E7CB] text-[#183D30] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#95500F]" />
                  <span>Adicionar reflexão bíblica</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestoreOriginal}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#52635A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar original</span>
                </button>
              </div>
            </div>

            {/* Secondary Reflection Picker (Section 13) */}
            {reflectionPickerOpen && (
              <div className="rounded-xl bg-[#F5F3ED] border border-[#C6A36A]/40 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-bold text-[#183D30]">
                    Selecionar reflexão do Bônus 02 ({BIBLICAL_REFLECTIONS.length} disponíveis)
                  </p>
                  <button
                    type="button"
                    onClick={() => setReflectionPickerOpen(false)}
                    aria-label="Fechar seletor de reflexões"
                    className="p-1 rounded-lg text-[#52635A] hover:bg-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={reflectionSearch}
                    onChange={(e) => setReflectionSearch(e.target.value)}
                    placeholder="Buscar reflexão por tema, título ou referência..."
                    className="w-full min-h-[40px] pl-9 pr-3 rounded-lg bg-white border border-[#17251E]/12 text-xs sm:text-sm text-[#17251E]"
                  />
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {filteredReflections.map((refl) => (
                    <div
                      key={refl.id}
                      className="rounded-lg bg-white p-3 border border-[#17251E]/10 space-y-2"
                    >
                      <div>
                        <p className="font-display text-xs sm:text-sm font-bold text-[#17251E]">
                          {refl.title}
                        </p>
                        <p className="text-[11px] text-[#52635A]">
                          {refl.theme} · {refl.reference}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleAppendReflection(refl, 'short')}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#DCEFE1] hover:bg-[#CBE5D2] text-[#183D30] text-[11px] font-semibold"
                        >
                          Pergunta e referência
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppendReflection(refl, 'full')}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#183D30] hover:bg-[#102D23] text-white text-[11px] font-semibold"
                        >
                          Reflexão completa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <textarea
              value={finalText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={9}
              aria-label="Editor livre da mensagem"
              className="w-full rounded-xl bg-[#F5F3ED] border border-[#17251E]/12 p-3.5 text-sm text-[#17251E] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#287A50]/35"
            />
            <p className="text-[11px] text-[#52635A]">
              Suas edições alteram apenas esta cópia e nunca sobrescrevem o modelo original da
              biblioteca.
            </p>

            {/* Primary Actions: Copiar mensagem & Abrir no WhatsApp */}
            <div className="pt-2 border-t border-[#17251E]/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopyFinal}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#F5F3ED] hover:bg-[#EAE6DC] text-[#17251E] font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Copy className="w-4 h-4 text-[#287A50]" />
                <span>Copiar mensagem</span>
              </button>

              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white font-display font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Abrir no WhatsApp</span>
              </button>
            </div>
          </section>

          {openedDirectly && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setOpenedDirectly(false);
                  setActiveMessageId(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#183D30] hover:bg-white/70 transition-colors"
              >
                Explorar todas as {WHATSAPP_MESSAGES.length} mensagens prontas
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN LIBRARY VIEW (Section 6)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#F5F3ED] pb-10">
      {/* Hero Header */}
      <section className="relative bg-[#183D30] text-white overflow-hidden">
        <img
          src="/src/assets/images/mensagens_lider_celular_1796237177906.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
        />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 min-h-[44px] -ml-2 px-2 rounded-lg text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{backLabel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPlanner}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <CalendarDays className="w-3.5 h-3.5 text-[#E7C98D]" />
              <span>Planejador Anual</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7C98D]">
            <MessageCircle className="w-3.5 h-3.5 text-[#C6A36A]" />
            <span>Bônus 03 · Liberado no Plano Premium</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
            Mensagens Prontas para WhatsApp
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-1.5 max-w-2xl">
            Comunique-se com sua célula de maneira prática, acolhedora e organizada.
          </p>
          <p className="text-xs font-semibold text-[#E7C98D] mt-3 tabular-nums">
            {WHATSAPP_MESSAGES.length} mensagens disponíveis · 12 categorias · Escolha. Personalize.
            Compartilhe.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Planner Context Quick Suggestions */}
        {suggestedMessages.length > 0 && (
          <section className="bg-white rounded-2xl p-5 border-2 border-[#287A50]/35 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#287A50] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A36A]" />
                  <span>
                    {inviteDraft?.actionLabel ?? 'Comunicação do encontro'}
                    {inviteDraft?.weekNumber
                      ? ` · Semana ${String(inviteDraft.weekNumber).padStart(2, '0')}`
                      : ''}
                  </span>
                </p>
                <h2 className="font-display text-base font-bold text-[#102D23] mt-0.5">
                  Modelos sugeridos com dados preenchidos
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {suggestedMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => openEditor(msg)}
                  className="rounded-xl bg-[#DCEFE1]/55 hover:bg-[#DCEFE1] border border-[#287A50]/20 p-3.5 text-left transition-colors"
                >
                  <p className="font-display text-sm font-bold text-[#102D23]">{msg.title}</p>
                  <p className="text-xs text-[#52635A] mt-0.5 line-clamp-1">{msg.whenToSend}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#52635A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar mensagem por título, categoria ou ocasião..."
            aria-label="Pesquisar mensagens prontas"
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

        {/* Favorites & Recently Used Quick Strips */}
        {(favoriteMessages.length > 0 || recentMessages.length > 0) &&
          !searchQuery.trim() &&
          selectedCategory === 'Todas' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {favoriteMessages.length > 0 && (
                <section className="bg-white rounded-2xl p-4 border border-[#17251E]/10 space-y-2.5">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#183D30] inline-flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-[#287A50]" fill="#287A50" />
                    <span>Suas favoritas ({favoriteMessages.length})</span>
                  </h2>
                  <div className="space-y-1.5">
                    {favoriteMessages.slice(0, 3).map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => openEditor(msg)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-[#F5F3ED]/75 hover:bg-[#DCEFE1]/60 text-xs font-semibold text-[#17251E] truncate transition-colors"
                      >
                        {msg.title}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {recentMessages.length > 0 && (
                <section className="bg-white rounded-2xl p-4 border border-[#17251E]/10 space-y-2.5">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wide text-[#183D30] inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#C6A36A]" />
                    <span>Utilizadas recentemente</span>
                  </h2>
                  <div className="space-y-1.5">
                    {recentMessages.slice(0, 3).map((msg) => (
                      <button
                        key={msg.id}
                        type="button"
                        onClick={() => openEditor(msg)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-[#F5F3ED]/75 hover:bg-[#DCEFE1]/60 text-xs font-semibold text-[#17251E] truncate transition-colors"
                      >
                        {msg.title}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

        {/* 12 Category Compact Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Todas');
              setVisibleLimit(16);
            }}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'Todas'
                ? 'bg-[#183D30] text-white'
                : 'bg-white text-[#17251E]/80 border border-[#17251E]/12 hover:bg-[#EAE6DC]'
            }`}
          >
            Todas ({WHATSAPP_MESSAGES.length})
          </button>

          {OFFICIAL_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                style={
                  active
                    ? { backgroundColor: '#183D30', color: '#FFFFFF' }
                    : { backgroundColor: cat.bg, color: cat.text }
                }
                className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {renderCategoryIcon(cat.icon, 'w-3.5 h-3.5 shrink-0')}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Result Count */}
        <div className="flex items-center justify-between text-xs text-[#52635A]">
          <span className="tabular-nums">
            Exibindo <strong>{displayedMessages.length}</strong> de {filteredMessages.length}{' '}
            mensagens
          </span>
          {(selectedCategory !== 'Todas' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todas');
                setSearchQuery('');
              }}
              className="font-semibold text-[#287A50] hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Empty State */}
        {filteredMessages.length === 0 && (
          <div className="bg-white rounded-2xl p-6 border border-[#17251E]/10 text-center space-y-3">
            <p className="font-display text-sm font-bold text-[#17251E]">
              Nenhuma mensagem encontrada para essa busca.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todas');
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#287A50] text-white text-xs sm:text-sm font-semibold"
            >
              Ver todas as mensagens
            </button>
          </div>
        )}

        {/* Compact Message Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayedMessages.map((msg) => {
            const saved = isItemFavorited(favorites, msg.id, 'whatsapp');
            const style = getCategoryStyle(msg.category);

            return (
              <article
                key={msg.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#17251E]/10 hover:border-[#287A50]/40 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold leading-5"
                      style={{ backgroundColor: style.bg, color: style.text }}
                    >
                      {renderCategoryIcon(style.icon, 'w-3 h-3')}
                      <span>{style.name}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(msg.id)}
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

                  <h2 className="font-display text-base font-bold text-[#17251E] leading-snug">
                    {msg.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#52635A] leading-relaxed line-clamp-2">
                    {formatMessagePreview(msg.text)}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#17251E]/8 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#52635A] truncate">{msg.whenToSend}</span>
                  <button
                    type="button"
                    onClick={() => openEditor(msg)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#287A50] hover:bg-[#216642] text-white text-xs font-display font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    Usar mensagem
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Load More when viewing "Todas" */}
        {displayedMessages.length < filteredMessages.length && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setVisibleLimit((n) => n + 20)}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-white border border-[#17251E]/15 hover:bg-[#EAE6DC] text-[#183D30] font-display font-semibold text-xs sm:text-sm transition-colors"
            >
              Carregar mais mensagens ({filteredMessages.length - displayedMessages.length}{' '}
              restantes)
            </button>
          </div>
        )}

        {/* Discrete Access to Loja do Líder at Bottom of Library (Section 10) */}
        <section className="pt-4">
          <div className="bg-white rounded-2xl p-5 border border-[#C6A36A]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#95500F] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C6A36A]" />
                <span>Loja do Líder · Recursos complementares</span>
              </p>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#183D30]">
                Conheça os recursos complementares da Loja do Líder
              </h2>
              <p className="text-xs sm:text-sm text-[#52635A]">
                Todas as {WHATSAPP_MESSAGES.length} mensagens prontas já estão liberadas no seu
                Plano Premium.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenStoreTab}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#183D30] hover:bg-[#102D23] text-white font-display font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors"
            >
              Conhecer Loja do Líder
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
