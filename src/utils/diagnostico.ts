import { areas, questions, goals, industries, sizes, systemCounts, timings, type Area, type AreaId } from '../data/autodiagnostico';

export interface DiagnosisState {
  industry: string;
  size: string;
  systems: string;
  /** Respuesta por pregunta: 0 no, 1 a veces, 2 seguido. Las que faltan no cuentan. */
  answers: Record<string, number>;
  goal: string;
  timing: string;
  name: string;
  company: string;
}

export const defaultDiagnosis = (): DiagnosisState => ({
  industry: '', size: '', systems: '', answers: {}, goal: '', timing: '', name: '', company: '',
});

export interface AreaScore {
  area: Area;
  /** De 0 a 100: cuánto pesa esta área según las respuestas. */
  score: number;
}

export interface Diagnosis {
  scores: AreaScore[];
  /** Las áreas que más pesan (hasta tres, solo si llegan al 25 %). */
  top: AreaScore[];
  /** De 0 a 100: cuánto se puede ganar ordenando la operación. */
  margin: number;
  marginLabel: string;
  answered: number;
  /** Lo que respondió «Seguido». */
  frequent: string[];
  industryLabel: string;
  sizeLabel: string;
  systemsLabel: string;
  goalLabel: string;
  timingLabel: string;
}

const labelOf = (list: readonly { id: string; label: string }[], id: string) => list.find((o) => o.id === id)?.label ?? '';

export function diagnose(state: DiagnosisState): Diagnosis {
  const goal = goals.find((g) => g.id === state.goal);
  const maxBoost = (id: AreaId) => Math.max(0, ...goals.map((g) => g.boost[id] ?? 0));

  // Pocos sistemas o todo en papel: pesa más tener un sistema de gestión. Muchos: pesa más integrarlos.
  const systemsBoost: Partial<Record<AreaId, number>> =
    state.systems === 'papel' ? { gestion: 3 } :
    state.systems === '6+' ? { integracion: 2, documentacion: 1 } :
    state.systems === '3-5' ? { integracion: 1 } : {};

  const scores = areas.map((area) => {
    let raw = 0;
    let max = 0;
    for (const q of questions) {
      const w = q.weights[area.id] ?? 0;
      if (!w) continue;
      max += w * 2;
      raw += w * (state.answers[q.id] ?? 0);
    }
    max += maxBoost(area.id) + 3;
    raw += (goal?.boost[area.id] ?? 0) + (systemsBoost[area.id] ?? 0);
    return { area, score: max ? Math.round((raw / max) * 100) : 0 };
  }).sort((a, b) => b.score - a.score);

  const values = Object.values(state.answers);
  const answered = values.length;
  const margin = answered ? Math.round((values.reduce((s, v) => s + v, 0) / (answered * 2)) * 100) : 0;
  const marginLabel =
    !answered ? 'Respondé algunas preguntas' :
    margin < 25 ? 'Tu operación está bastante ordenada' :
    margin < 55 ? 'Hay puntos claros para mejorar' :
    'Hay mucho para ganar ordenando';

  return {
    scores,
    top: scores.filter((s) => s.score >= 25).slice(0, 3),
    margin,
    marginLabel,
    answered,
    frequent: questions.filter((q) => state.answers[q.id] === 2).map((q) => q.text),
    industryLabel: labelOf(industries, state.industry),
    sizeLabel: labelOf(sizes, state.size),
    systemsLabel: labelOf(systemCounts, state.systems),
    goalLabel: labelOf(goals, state.goal),
    timingLabel: labelOf(timings, state.timing),
  };
}

export function diagnosisNumber(date = new Date()) {
  const pad = (v: number) => String(v).padStart(2, '0');
  return `DIAG-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

/** Texto para WhatsApp o para el formulario de contacto. */
export function diagnosisMessage(d: Diagnosis, state: DiagnosisState) {
  const who = [state.name.trim(), state.company.trim()].filter(Boolean).join(', ');
  const company = [d.industryLabel, d.sizeLabel && `${d.sizeLabel.toLowerCase()}`].filter(Boolean).join(', ');
  return [
    `Hola Osmar, hice el autodiagnóstico en tu sitio (${diagnosisNumber()}).`,
    who ? `Soy ${who}.` : '',
    company ? `Empresa: ${company}.` : '',
    d.systemsLabel ? `Sistemas: ${d.systemsLabel.toLowerCase()}.` : '',
    d.top.length ? `Lo que más pesa: ${d.top.map((t) => `${t.area.label} (${t.score} %)`).join(', ')}.` : '',
    d.frequent.length ? `Pasa seguido:\n${d.frequent.map((f) => `- ${f.replace(/^¿|\?$/g, '')}`).join('\n')}` : '',
    d.goalLabel ? `Lo que más me importa: ${d.goalLabel.toLowerCase()}.` : '',
    d.timingLabel ? `Plazo: ${d.timingLabel.toLowerCase()}.` : '',
    '¿Podemos hablar?',
  ].filter(Boolean).join('\n');
}
