import { SITE } from "../../config/site";
import { useI18n } from "../../i18n/context";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="relative left-1/2 w-screen -translate-x-1/2 border-t border-[var(--dashboard-border)] bg-slate-100 py-6">
      <div className="mx-auto w-full max-w-[1360px] space-y-1.5 px-4 text-xs text-slate-600 md:px-8">
        {SITE.demoData ? <p className="font-semibold text-amber-800">{t("demo.banner")}</p> : null}
        <p>{t("footer.privacy", { n: SITE.minCellSize })}</p>
        <p>
          {t("footer.credit")}{" "}
          <a
            href={SITE.originalRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="focus-ring font-semibold text-violet-700 underline underline-offset-2 hover:text-violet-900"
          >
            {t("footer.code")}
          </a>
        </p>
      </div>
    </footer>
  );
}
