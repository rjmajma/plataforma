import { useMemo } from "react";
import { ChartCard } from "./charts/ChartCard";
import { ChartRenderer } from "./charts/ChartRenderer";
import {
  buildOccupationByCountryOption,
  buildOccupationDemandOption,
  buildTopOccupationsOption,
} from "./charts/chartOptions";
import { useOccupationByCountry, useOccupationDemand, useTopOccupations } from "../../lib/query/hooks";
import { useI18n } from "../../i18n/context";

interface LaborDemandSectionProps {
  uf: string;
  competencia: string;
}

/**
 * Where the jobs are (registered vacancies) next to where migrant workers are being hired,
 * plus which occupations each nationality is hired into.
 */
export function LaborDemandSection({ uf, competencia }: LaborDemandSectionProps) {
  const i18n = useI18n();
  const { t, month } = i18n;
  const comp = /^\d{4}-\d{2}$/.test(competencia) ? competencia : "";
  const period = comp ? month(comp) : "";
  const tv = (key: Parameters<typeof t>[0]) => t(key, { period });

  const qDemand = useOccupationDemand(uf, comp, 10);
  const qOccupations = useTopOccupations(uf, comp, 10);
  const qByCountry = useOccupationByCountry(uf, comp);

  const demandOption = useMemo(
    () => buildOccupationDemandOption(qDemand.data?.rows ?? [], i18n),
    [qDemand.data, i18n]
  );
  const occupationsOption = useMemo(
    () => buildTopOccupationsOption(qOccupations.data?.rows ?? [], i18n),
    [qOccupations.data, i18n]
  );
  const byCountryOption = useMemo(
    () => (qByCountry.data ? buildOccupationByCountryOption(qByCountry.data, i18n) : {}),
    [qByCountry.data, i18n]
  );

  const noData = (missing?: string[]) => ({
    title: t("chart.noData.title"),
    message: t("chart.noData.message"),
    missingFields: missing,
  });

  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 bg-white py-6 md:py-8">
      <div className="mx-auto w-full max-w-[1360px] space-y-4 px-4 md:px-8">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--dashboard-text)] md:text-3xl">{t("section.demand.title")}</h2>
          <p className="text-sm text-[var(--dashboard-muted)]">{t("section.demand.subtitle")}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <ChartCard
            chartId="occupationDemand"
            title={tv("chart.demand.title")}
            subtitle={tv("chart.demand.subtitle")}
            loading={qDemand.isLoading}
            error={qDemand.error ? (qDemand.error as Error).message : null}
            empty={qDemand.data && qDemand.data.rows.length === 0 ? noData(qDemand.data.missing_fields) : null}
          >
            <ChartRenderer option={demandOption} onError={() => undefined} height={380} />
            <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
          </ChartCard>
          <ChartCard
            chartId="topOccupations"
            title={tv("chart.occupations.title")}
            subtitle={tv("chart.occupations.subtitle")}
            loading={qOccupations.isLoading}
            error={qOccupations.error ? (qOccupations.error as Error).message : null}
            empty={
              qOccupations.data && qOccupations.data.rows.length === 0 ? noData(qOccupations.data.missing_fields) : null
            }
          >
            <ChartRenderer option={occupationsOption} onError={() => undefined} height={380} />
            <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
          </ChartCard>
          <div className="xl:col-span-2">
            <ChartCard
              chartId="occupationByCountry"
              title={tv("chart.occCountry.title")}
              subtitle={tv("chart.occCountry.subtitle")}
              loading={qByCountry.isLoading}
              error={qByCountry.error ? (qByCountry.error as Error).message : null}
              empty={qByCountry.data && qByCountry.data.rows.length === 0 ? noData(qByCountry.data.missing_fields) : null}
            >
              <ChartRenderer option={byCountryOption} onError={() => undefined} height={420} />
              <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
            </ChartCard>
          </div>
        </div>
      </div>
    </section>
  );
}
