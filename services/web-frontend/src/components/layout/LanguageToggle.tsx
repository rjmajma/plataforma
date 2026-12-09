import { useI18n } from "../../i18n/context";
import { LANGUAGES, LANGUAGE_LABELS } from "../../i18n/translations";

export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="radiogroup"
      aria-label={t("nav.language")}
      className="inline-flex items-center rounded-full border border-[var(--dashboard-border)] bg-white p-0.5"
    >
      {LANGUAGES.map((code) => {
        const active = code === lang;
        return (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={LANGUAGE_LABELS[code].name}
            title={LANGUAGE_LABELS[code].name}
            onClick={() => setLang(code)}
            className={`focus-ring rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              active ? "bg-slate-800 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {LANGUAGE_LABELS[code].short}
          </button>
        );
      })}
    </div>
  );
}
