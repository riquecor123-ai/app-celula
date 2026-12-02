import type { Activity, BiblicalReflection, WhatsAppMessage } from '../types/acervo';

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function shareContent(params: {
  title: string;
  text: string;
}): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  const copied = await copyTextToClipboard(params.text);
  return copied ? 'copied' : 'failed';
}

export function formatActivityForShare(activity: Activity, categoryName: string): string {
  const lines: string[] = [
    `*${activity.title}*`,
    `${categoryName} | Duração: ${activity.duration} | Participantes: ${activity.participants}`,
    '',
    `*Objetivo:* ${activity.objective}`,
    '',
    '*Materiais necessários:*',
    ...activity.materials.map((m) => `- ${m}`),
    '',
  ];

  if (activity.meetingStages && activity.meetingStages.length > 0) {
    lines.push('*Etapas do Encontro:*');
    activity.meetingStages.forEach((stage) => {
      lines.push(`${stage.stageName} (${stage.duration}): ${stage.instructions}`);
    });
    lines.push('');
  }

  lines.push('*Passo a passo:*');
  activity.steps.forEach((step, idx) => {
    lines.push(`${idx + 1}. ${step}`);
  });

  lines.push(
    '',
    `*Conexão Bíblica (${activity.biblicalConnection.reference}):*`,
    `"${activity.biblicalConnection.verseText}"`,
    activity.biblicalConnection.explanation,
    '',
    '*Perguntas para reflexão:*',
    ...activity.reflectionQuestions.map((q) => `- ${q}`),
    '',
    `*Aplicação prática:* ${activity.practicalApplication}`,
    '',
    `*Dica para o líder:* ${activity.leaderTip}`,
    '',
    '— Acervo do Líder de Célula'
  );

  return lines.join('\n');
}

export function formatReflectionForShare(reflection: BiblicalReflection): string {
  const lines: string[] = [
    `*${reflection.title}*`,
    `Referência bíblica: ${reflection.reference}`,
  ];

  if (reflection.verseText && reflection.verseText.trim().length > 0) {
    lines.push(`"${reflection.verseText.trim()}"`);
  }

  lines.push('', ...reflection.message, '', `*Aplicação prática:* ${reflection.practicalApplication}`);

  if (reflection.reflectionQuestion && reflection.reflectionQuestion.trim().length > 0) {
    lines.push(`*Pergunta para reflexão:* ${reflection.reflectionQuestion.trim()}`);
  }

  lines.push(`*Oração final:* ${reflection.shortPrayer}`);

  return lines.join('\n');
}

export function formatWhatsAppForShare(msg: WhatsAppMessage): string {
  return msg.text;
}
