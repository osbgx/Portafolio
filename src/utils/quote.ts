import {
  siteTypes, features, textOptions, imageOptions, hostingOptions, timingOptions,
  urgentSurcharge, maintenance, includedForAll, type Choice,
} from '../data/cotizador';

export interface QuoteState {
  type: string;
  units: number;
  features: string[];
  text: string;
  images: string;
  hosting: string;
  timing: string;
  maintenance: boolean;
  name: string;
  company: string;
}

export interface QuoteLine {
  label: string;
  detail?: string;
  amount: number;
}

export interface Quote {
  typeLabel: string;
  lines: QuoteLine[];
  subtotal: number;
  total: number;
  days: number;
  monthly: number;
}

export const defaultState = (): QuoteState => ({
  type: siteTypes[0].id,
  units: siteTypes[0].unit.included,
  features: [],
  text: textOptions[0].id,
  images: imageOptions[0].id,
  hosting: hostingOptions[0].id,
  timing: timingOptions[0].id,
  maintenance: false,
  name: '',
  company: '',
});

export const formatGs = (n: number) => `Gs. ${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

export const choicePrice = (c: Choice | undefined, typeId: string) => {
  if (!c) return 0;
  return typeof c.price === 'number' ? c.price : (c.price[typeId] ?? 0);
};

export function calculate(state: QuoteState): Quote {
  const type = siteTypes.find((t) => t.id === state.type) ?? siteTypes[0];
  const lines: QuoteLine[] = [];
  let days = type.days;

  lines.push({ label: type.label, detail: `Incluye: ${[...type.includes, ...includedForAll].map((t) => t[0].toLowerCase() + t.slice(1)).join(', ')}.`, amount: type.price });

  const extra = Math.max(0, state.units - type.unit.included);
  if (extra > 0) {
    lines.push({
      label: `${extra} ${extra === 1 ? type.unit.singular : type.unit.label.toLowerCase()} más`,
      detail: `${state.units} en total; el precio base incluye ${type.unit.included}.`,
      amount: extra * type.unit.price,
    });
    days += Math.ceil(extra / (type.id === 'catalogo' ? 20 : 2));
  }

  for (const f of features) {
    if (!state.features.includes(f.id) || type.includedFeatures.includes(f.id)) continue;
    lines.push({ label: f.label, detail: f.desc, amount: f.price });
    days += f.days;
  }

  const extras: [Choice[], string, number][] = [
    [textOptions, state.text, 3],
    [imageOptions, state.images, 1],
    [hostingOptions, state.hosting, 1],
  ];
  for (const [options, id, extraDays] of extras) {
    const c = options.find((o) => o.id === id);
    const amount = choicePrice(c, type.id);
    if (c && amount > 0) {
      lines.push({ label: c.short ?? c.label, detail: c.desc, amount });
      days += extraDays;
    }
  }

  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  let total = subtotal;
  if (state.timing === 'urgente') {
    const surcharge = Math.round((subtotal * urgentSurcharge) / 10_000) * 10_000;
    lines.push({ label: 'Entrega urgente', detail: `Recargo del ${urgentSurcharge * 100} %.`, amount: surcharge });
    total += surcharge;
    days = Math.ceil(days / 2);
  }

  return { typeLabel: type.label, lines, subtotal, total, days, monthly: state.maintenance ? maintenance.price : 0 };
}
