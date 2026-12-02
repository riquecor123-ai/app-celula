export interface PlannerCycleDef {
  cycleNumber: number;
  monthLabel: string;
  theme: string;
  objective: string;
  weekRange: [number, number];
  badgeColor: string;
  suggestedSpecialIds: string[];
  specialNote?: string;
}

export interface PlannerTemplateWeek {
  weekNumber: number;
  cycleNumber: number;
  activityId: string;
}

export const PLANNER_CHECKLIST_ITEMS = [
  { key: 'materiais', label: 'Conferir materiais' },
  { key: 'passagem', label: 'Ler a passagem bíblica' },
  { key: 'palavra', label: 'Revisar a palavra principal' },
  { key: 'dinamica', label: 'Preparar a dinâmica' },
  { key: 'ambiente', label: 'Organizar o ambiente' },
  { key: 'convite', label: 'Preparar o convite' },
] as const;

export const PLANNER_WEEKDAYS = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
] as const;

export const PLANNER_RECOMMENDED_PRODUCT_IDS = ['kit-multiplicacao'] as const;

export const PLANNER_CYCLES: PlannerCycleDef[] = [
  {
    cycleNumber: 1,
    monthLabel: 'Janeiro',
    theme: 'Fundamentos da fé',
    objective: 'Estabelecer os princípios básicos da caminhada cristã.',
    weekRange: [1, 4],
    badgeColor: '#287A50',
    suggestedSpecialIds: ['esp-15'],
  },
  {
    cycleNumber: 2,
    monthLabel: 'Fevereiro',
    theme: 'Relacionamento com Deus',
    objective: 'Fortalecer a confiança, a oração e a compreensão do amor divino.',
    weekRange: [5, 8],
    badgeColor: '#157A7A',
    suggestedSpecialIds: ['esp-04'],
  },
  {
    cycleNumber: 3,
    monthLabel: 'Março',
    theme: 'Transformação e caráter',
    objective: 'Desenvolver humildade, integridade e amadurecimento pessoal.',
    weekRange: [9, 13],
    badgeColor: '#6B429E',
    suggestedSpecialIds: ['esp-06'],
  },
  {
    cycleNumber: 4,
    monthLabel: 'Abril',
    theme: 'Amadurecimento espiritual',
    objective: 'Desenvolver discernimento, hábitos e coerência cristã.',
    weekRange: [14, 17],
    badgeColor: '#3C4FA3',
    suggestedSpecialIds: ['esp-12'],
    specialNote: 'Na data apropriada ao calendário do ano selecionado.',
  },
  {
    cycleNumber: 5,
    monthLabel: 'Maio',
    theme: 'Virtudes cristãs',
    objective: 'Fortalecer generosidade, humildade, perseverança e amizade.',
    weekRange: [18, 21],
    badgeColor: '#A87710',
    suggestedSpecialIds: ['esp-10'],
  },
  {
    cycleNumber: 6,
    monthLabel: 'Junho',
    theme: 'Relacionamentos saudáveis',
    objective: 'Desenvolver perdão, respeito, comunicação e cuidado familiar.',
    weekRange: [22, 26],
    badgeColor: '#B43C6E',
    suggestedSpecialIds: ['esp-07'],
    specialNote: 'Quando adequado ao público.',
  },
  {
    cycleNumber: 7,
    monthLabel: 'Julho',
    theme: 'Fé na vida cotidiana',
    objective: 'Aplicar princípios cristãos nos relacionamentos, estudos e trabalho.',
    weekRange: [27, 30],
    badgeColor: '#183D30',
    suggestedSpecialIds: ['esp-05'],
  },
  {
    cycleNumber: 8,
    monthLabel: 'Agosto',
    theme: 'Confiança e esperança',
    objective: 'Fortalecer discernimento e confiança diante dos desafios.',
    weekRange: [31, 34],
    badgeColor: '#1E5AA8',
    suggestedSpecialIds: ['esp-08'],
    specialNote: 'Quando adequado ao público.',
  },
  {
    cycleNumber: 9,
    monthLabel: 'Setembro',
    theme: 'Equilíbrio e perseverança',
    objective: 'Desenvolver coragem, equilíbrio, confiança e oração.',
    weekRange: [35, 39],
    badgeColor: '#C9651C',
    suggestedSpecialIds: ['esp-04'],
    specialNote: 'Pode ser reaplicada com novos temas.',
  },
  {
    cycleNumber: 10,
    monthLabel: 'Outubro',
    theme: 'Serviço cristão',
    objective: 'Desenvolver participação, cuidado e responsabilidade coletiva.',
    weekRange: [40, 43],
    badgeColor: '#287A50',
    suggestedSpecialIds: ['esp-09'],
    specialNote: 'Quando houver crianças.',
  },
  {
    cycleNumber: 11,
    monthLabel: 'Novembro',
    theme: 'Discipulado e liderança',
    objective: 'Desenvolver colaboradores e fortalecer a continuidade da célula.',
    weekRange: [44, 47],
    badgeColor: '#C84B3E',
    suggestedSpecialIds: ['esp-16'],
  },
  {
    cycleNumber: 12,
    monthLabel: 'Dezembro',
    theme: 'Legado e continuidade',
    objective: 'Consolidar os aprendizados do ano e preparar novas etapas.',
    weekRange: [48, 52],
    badgeColor: '#102D23',
    suggestedSpecialIds: ['esp-13', 'esp-14'],
  },
];

// 52 distinct Roteiros Completos mapped in exact editorial order:
// Weeks 01-49 -> rot-03..rot-51, Week 50 -> rot-01 (original 01), Week 51 -> rot-02 (original 02), Week 52 -> rot-52
export const PLANNER_TEMPLATE_52: PlannerTemplateWeek[] = [
  // Ciclo 01 (Semanas 1-4)
  { weekNumber: 1, cycleNumber: 1, activityId: 'rot-03' },
  { weekNumber: 2, cycleNumber: 1, activityId: 'rot-04' },
  { weekNumber: 3, cycleNumber: 1, activityId: 'rot-05' },
  { weekNumber: 4, cycleNumber: 1, activityId: 'rot-06' },
  // Ciclo 02 (Semanas 5-8)
  { weekNumber: 5, cycleNumber: 2, activityId: 'rot-07' },
  { weekNumber: 6, cycleNumber: 2, activityId: 'rot-08' },
  { weekNumber: 7, cycleNumber: 2, activityId: 'rot-09' },
  { weekNumber: 8, cycleNumber: 2, activityId: 'rot-10' },
  // Ciclo 03 (Semanas 9-13)
  { weekNumber: 9, cycleNumber: 3, activityId: 'rot-11' },
  { weekNumber: 10, cycleNumber: 3, activityId: 'rot-12' },
  { weekNumber: 11, cycleNumber: 3, activityId: 'rot-13' },
  { weekNumber: 12, cycleNumber: 3, activityId: 'rot-14' },
  { weekNumber: 13, cycleNumber: 3, activityId: 'rot-15' },
  // Ciclo 04 (Semanas 14-17)
  { weekNumber: 14, cycleNumber: 4, activityId: 'rot-16' },
  { weekNumber: 15, cycleNumber: 4, activityId: 'rot-17' },
  { weekNumber: 16, cycleNumber: 4, activityId: 'rot-18' },
  { weekNumber: 17, cycleNumber: 4, activityId: 'rot-19' },
  // Ciclo 05 (Semanas 18-21)
  { weekNumber: 18, cycleNumber: 5, activityId: 'rot-20' },
  { weekNumber: 19, cycleNumber: 5, activityId: 'rot-21' },
  { weekNumber: 20, cycleNumber: 5, activityId: 'rot-22' },
  { weekNumber: 21, cycleNumber: 5, activityId: 'rot-23' },
  // Ciclo 06 (Semanas 22-26)
  { weekNumber: 22, cycleNumber: 6, activityId: 'rot-24' },
  { weekNumber: 23, cycleNumber: 6, activityId: 'rot-25' },
  { weekNumber: 24, cycleNumber: 6, activityId: 'rot-26' },
  { weekNumber: 25, cycleNumber: 6, activityId: 'rot-27' },
  { weekNumber: 26, cycleNumber: 6, activityId: 'rot-28' },
  // Ciclo 07 (Semanas 27-30)
  { weekNumber: 27, cycleNumber: 7, activityId: 'rot-29' },
  { weekNumber: 28, cycleNumber: 7, activityId: 'rot-30' },
  { weekNumber: 29, cycleNumber: 7, activityId: 'rot-31' },
  { weekNumber: 30, cycleNumber: 7, activityId: 'rot-32' },
  // Ciclo 08 (Semanas 31-34)
  { weekNumber: 31, cycleNumber: 8, activityId: 'rot-33' },
  { weekNumber: 32, cycleNumber: 8, activityId: 'rot-34' },
  { weekNumber: 33, cycleNumber: 8, activityId: 'rot-35' },
  { weekNumber: 34, cycleNumber: 8, activityId: 'rot-36' },
  // Ciclo 09 (Semanas 35-39)
  { weekNumber: 35, cycleNumber: 9, activityId: 'rot-37' },
  { weekNumber: 36, cycleNumber: 9, activityId: 'rot-38' },
  { weekNumber: 37, cycleNumber: 9, activityId: 'rot-39' },
  { weekNumber: 38, cycleNumber: 9, activityId: 'rot-40' },
  { weekNumber: 39, cycleNumber: 9, activityId: 'rot-41' },
  // Ciclo 10 (Semanas 40-43)
  { weekNumber: 40, cycleNumber: 10, activityId: 'rot-42' },
  { weekNumber: 41, cycleNumber: 10, activityId: 'rot-43' },
  { weekNumber: 42, cycleNumber: 10, activityId: 'rot-44' },
  { weekNumber: 43, cycleNumber: 10, activityId: 'rot-45' },
  // Ciclo 11 (Semanas 44-47)
  { weekNumber: 44, cycleNumber: 11, activityId: 'rot-46' },
  { weekNumber: 45, cycleNumber: 11, activityId: 'rot-47' },
  { weekNumber: 46, cycleNumber: 11, activityId: 'rot-48' },
  { weekNumber: 47, cycleNumber: 11, activityId: 'rot-49' },
  // Ciclo 12 (Semanas 48-52)
  { weekNumber: 48, cycleNumber: 12, activityId: 'rot-50' },
  { weekNumber: 49, cycleNumber: 12, activityId: 'rot-51' },
  { weekNumber: 50, cycleNumber: 12, activityId: 'rot-01' },
  { weekNumber: 51, cycleNumber: 12, activityId: 'rot-02' },
  { weekNumber: 52, cycleNumber: 12, activityId: 'rot-52' },
];

export function getCycleForWeek(weekNumber: number): PlannerCycleDef {
  return (
    PLANNER_CYCLES.find(
      (c) => weekNumber >= c.weekRange[0] && weekNumber <= c.weekRange[1]
    ) ?? PLANNER_CYCLES[0]
  );
}
