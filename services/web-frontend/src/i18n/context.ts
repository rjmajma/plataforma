import { createContext, useContext } from "react";
import { DICTIONARIES, NUMBER_LOCALE, type Lang, type TranslationKey } from "./translations";
import { translateDataLabel, type DataField } from "./dataLabels";
import { SITE } from "../config/site";

export interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Interface string, with optional {placeholder} values. */
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  /** Display label for a value that comes from the data (country, sector, etc.). */
  label: (field: DataField, value: string) => string;
  /** Number in the active locale; "—" for null. */
  num: (value: number | null | undefined, options?: Intl.NumberFormatOptions) => string;
  /** Brazilian reais in the active locale; "—" for null. */
  money: (value: number | null | undefined, options?: Intl.NumberFormatOptions) => string;
  /** "2025-03" → "Mar 2025" / "mar 2025" / "mar. de 2025". Unparseable values pass through. */
  month: (yyyyMm: string) => string;
}

export function createI18n(lang: Lang, setLang: (lang: Lang) => void): I18n {
  const dict = DICTIONARIES[lang];
  const locale = NUMBER_LOCALE[lang];
  const monthFormat = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });

  return {
    lang,
    setLang,
    t: (key, vars) => {
      const text = dict[key] ?? DICTIONARIES.pt[key] ?? key;
      const all: Record<string, string | number> = { region: SITE.regionName, ...vars };
      return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in all ? String(all[name]) : match));
    },
    label: (field, value) => translateDataLabel(field, value, lang),
    num: (value, options) => (value == null || !Number.isFinite(value) ? "—" : value.toLocaleString(locale, options)),
    // Always "R$": some locales (e.g. es-CO) would otherwise print "BRL" or a bare "$".
    money: (value, options) =>
      value == null || !Number.isFinite(value)
        ? "—"
        : `R$ ${value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, ...options })}`,
    month: (yyyyMm) => {
      const m = /^(\d{4})-(\d{2})$/.exec(yyyyMm);
      if (!m) return yyyyMm;
      return monthFormat.format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1)));
    },
  };
}

export const I18nContext = createContext<I18n>(createI18n("es", () => undefined));

export function useI18n(): I18n {
  return useContext(I18nContext);
}
