export function quantile(sorted: number[], q: number) {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const frac = pos - base;
  return sorted[base] + (sorted[Math.min(base + 1, sorted.length - 1)] - sorted[base]) * frac;
}

import type { Lang } from "../../../i18n/translations";

/** Short axis labels per language; `aliases` match the Portuguese values stored in the data. */
const EDUCATION_ORDER = [
  {
    shortLabel: { pt: "Fund.\nincompleto", es: "Básica\nincompleta", en: "Some\nelementary" },
    aliases: ["sem instrucao", "sem instrução", "fundamental incompleto"],
  },
  {
    shortLabel: { pt: "Fund.\ncompleto", es: "Básica\ncompleta", en: "Elementary" },
    aliases: ["fundamental completo"],
  },
  {
    shortLabel: { pt: "Médio\nincompleto", es: "Media\nincompleta", en: "Some high\nschool" },
    aliases: ["medio incompleto", "médio incompleto"],
  },
  {
    shortLabel: { pt: "Médio\ncompleto", es: "Media\ncompleta", en: "High\nschool" },
    aliases: ["medio completo", "médio completo"],
  },
  {
    shortLabel: { pt: "Superior\nincompleto", es: "Superior\nincompleta", en: "Some\ncollege" },
    aliases: ["superior incompleto"],
  },
  {
    shortLabel: { pt: "Superior\ncompleto", es: "Superior\ncompleta", en: "College\ndegree" },
    aliases: ["superior completo"],
  },
  { shortLabel: { pt: "Pós-\ngraduação", es: "Posgrado", en: "Post-\ngraduate" }, aliases: ["pos", "pós"] },
] as const;

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Ordem crescente das faixas etárias (menos de 18 primeiro, 65+ por último). */
export function faixaEtariaOrder(label: string): number {
  const n = normalizeText(label);
  if (n.includes("menos de 18")) return 0;
  if (n.includes("18 a 24")) return 1;
  if (n.includes("25 a 29")) return 2;
  if (n.includes("30 a 39")) return 3;
  if (n.includes("40 a 49")) return 4;
  if (n.includes("50 a 64")) return 5;
  if (n.includes("65 anos") || n.includes("65 ou mais")) return 6;
  return 99;
}

export function educationLabelInfo(label: string, lang: Lang = "pt") {
  const normalized = normalizeText(label);
  const order = EDUCATION_ORDER.findIndex((item) =>
    item.aliases.some((alias) => normalized.includes(normalizeText(alias)))
  );
  return {
    order: order >= 0 ? order : 999,
    shortLabel: order >= 0 ? EDUCATION_ORDER[order].shortLabel[lang] : label,
  };
}
