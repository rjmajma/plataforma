import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  HeatmapSalarySectorAge,
  SalaryAgeGenderRow,
  SalaryBoxEducationRow,
  TimeseriesSaldoRow,
  TopBottomRow,
  TopCountryRow,
  TreemapSectorCountryRow,
} from "../../../lib/api/schemas";
import type { EmptyAwareRows } from "../../../lib/api/client";
import { ChartCard } from "./ChartCard";
import { ChartRenderer } from "./ChartRenderer";
import { ColorScaleControls } from "./ColorScaleControls";
import { FullscreenChartModal } from "./FullscreenChartModal";
import { EmptyState } from "../../../components/common/EmptyState";
import {
  buildAgeGenderOption,
  buildBoxOption,
  buildHeatmapOption,
  buildSeriesOption,
  buildTopCountriesOption,
  buildTopMunicipiosOption,
  buildTreemapOption,
} from "./chartOptions";
import { prepareTreemap } from "./treemap";
import { useI18n } from "../../../i18n/context";

interface DashboardChartsProps {
  /** Selected month, already formatted for display (fills {period} in subtitles). */
  period: string;
  topCountries: EmptyAwareRows<TopCountryRow> | null;
  salaryByAgeGender: EmptyAwareRows<SalaryAgeGenderRow> | null;
  salaryBoxByEducation: EmptyAwareRows<SalaryBoxEducationRow> | null;
  treemapSectorCountry: TreemapSectorCountryRow[] | null;
  timeseriesSaldo: EmptyAwareRows<TimeseriesSaldoRow> | null;
  heatmapSalarySectorAge: HeatmapSalarySectorAge | null;
  topMunicipiosMov: EmptyAwareRows<TopBottomRow> | null;
}

type ExpandedChartId =
  | "topCountries"
  | "ageGender"
  | "salaryEducation"
  | "treemap"
  | "timeseries"
  | "heatmap"
  | "topMunicipios";

export function DashboardCharts({
  period,
  topCountries,
  salaryByAgeGender,
  salaryBoxByEducation,
  treemapSectorCountry,
  timeseriesSaldo,
  heatmapSalarySectorAge,
  topMunicipiosMov,
}: DashboardChartsProps) {
  const i18n = useI18n();
  const { label } = i18n;
  const t = (key: Parameters<typeof i18n.t>[0], vars?: Record<string, string | number>) =>
    i18n.t(key, { period, ...vars });
  const [treemapError, setTreemapError] = useState("");
  const [treemapAdvancedEnabled, setTreemapAdvancedEnabled] = useState(false);
  const [treemapScaleMode, setTreemapScaleMode] = useState<"global" | "robust" | "custom">("robust");
  const [treemapCustomRange, setTreemapCustomRange] = useState<{ min: number; max: number } | null>(null);
  const [expandedChartId, setExpandedChartId] = useState<ExpandedChartId | null>(null);
  const [expandTrigger, setExpandTrigger] = useState<HTMLButtonElement | null>(null);
  const mockEnabled = import.meta.env.VITE_TREEMAP_MOCK === "1";

  const handleExpand = (chartId: string, trigger: HTMLButtonElement) => {
    setExpandedChartId(chartId as ExpandedChartId);
    setExpandTrigger(trigger);
  };

  const handleCloseExpanded = () => {
    setExpandedChartId(null);
  };

  const treemapPrepared = useMemo(
    () =>
      prepareTreemap(treemapSectorCountry, mockEnabled, {
        secao: (v) => label("secao", v),
        pais: (v) => label("pais", v),
        emptyRows: i18n.t("chart.treemap.emptyRows"),
      }),
    [label, mockEnabled, i18n, treemapSectorCountry]
  );

  useEffect(() => {
    if (typeof treemapPrepared.robustMin === "number" && typeof treemapPrepared.robustMax === "number") {
      setTreemapCustomRange({ min: treemapPrepared.robustMin as number, max: treemapPrepared.robustMax as number });
    }
  }, [treemapPrepared.robustMax, treemapPrepared.robustMin]);

  const treemapScale = useMemo(() => {
    const globalMin = Number(treemapPrepared.globalMin ?? 0);
    const globalMax = Number(treemapPrepared.globalMax ?? 1);
    const robustMin = Number(treemapPrepared.robustMin ?? globalMin);
    const robustMax = Number(treemapPrepared.robustMax ?? globalMax);
    if (!treemapAdvancedEnabled) {
      return { min: robustMin, max: robustMax };
    }
    if (treemapScaleMode === "global") {
      return { min: globalMin, max: globalMax };
    }
    if (treemapScaleMode === "robust") {
      return { min: robustMin, max: robustMax };
    }
    const customMin = Number(treemapCustomRange?.min ?? robustMin);
    const customMax = Number(treemapCustomRange?.max ?? robustMax);
    return {
      min: Math.min(customMin, customMax - 1),
      max: Math.max(customMax, customMin + 1),
    };
  }, [
    treemapAdvancedEnabled,
    treemapCustomRange?.max,
    treemapCustomRange?.min,
    treemapPrepared.globalMax,
    treemapPrepared.globalMin,
    treemapPrepared.robustMax,
    treemapPrepared.robustMin,
    treemapScaleMode,
  ]);

  const topCountriesOption = useMemo(() => buildTopCountriesOption(topCountries, i18n), [topCountries, i18n]);
  const ageGenderOption = useMemo(() => buildAgeGenderOption(salaryByAgeGender, i18n), [salaryByAgeGender, i18n]);
  const boxOption = useMemo(() => buildBoxOption(salaryBoxByEducation, i18n), [salaryBoxByEducation, i18n]);
  const seriesOption = useMemo(() => buildSeriesOption(timeseriesSaldo, i18n), [timeseriesSaldo, i18n]);
  const heatmapOption = useMemo(() => buildHeatmapOption(heatmapSalarySectorAge, i18n), [heatmapSalarySectorAge, i18n]);
  const topMunicipiosOption = useMemo(() => buildTopMunicipiosOption(topMunicipiosMov, i18n), [topMunicipiosMov, i18n]);
  const treemapOption = useMemo(
    () => buildTreemapOption(treemapPrepared.data, treemapScale, i18n),
    [treemapPrepared.data, treemapScale, i18n]
  );

  const expandedChartMeta: Record<ExpandedChartId, { title: string; subtitle?: string }> = {
    topCountries: {
      title: t("chart.topCountries.title"),
      subtitle: t("chart.topCountries.subtitle"),
    },
    ageGender: {
      title: t("chart.ageGender.title"),
      subtitle: t("chart.ageGender.subtitle"),
    },
    salaryEducation: {
      title: t("chart.education.title"),
      subtitle: t("chart.education.subtitle"),
    },
    treemap: {
      title: t("chart.treemap.title"),
      subtitle: mockEnabled
        ? t("chart.treemap.subtitleMock")
        : t("chart.treemap.subtitle"),
    },
    timeseries: {
      title: t("chart.timeseries.title"),
      subtitle: t("chart.timeseries.subtitle"),
    },
    heatmap: {
      title: t("chart.heatmap.title"),
      subtitle: t("chart.heatmap.subtitle"),
    },
    topMunicipios: {
      title: t("chart.topMunicipios.title"),
      subtitle: t("chart.topMunicipios.subtitle"),
    },
  };

  const expandedChartContent: ReactNode = useMemo(() => {
    if (!expandedChartId) return null;
    if (expandedChartId === "topCountries") return <ChartRenderer option={topCountriesOption} onError={() => undefined} height={620} />;
    if (expandedChartId === "ageGender") return <ChartRenderer option={ageGenderOption} onError={() => undefined} height={620} />;
    if (expandedChartId === "salaryEducation") return <ChartRenderer option={boxOption} onError={() => undefined} height={620} />;
    if (expandedChartId === "treemap") return <ChartRenderer option={treemapOption} onError={setTreemapError} height={620} />;
    if (expandedChartId === "timeseries") return <ChartRenderer option={seriesOption} onError={() => undefined} height={620} />;
    if (expandedChartId === "heatmap") return <ChartRenderer option={heatmapOption} onError={() => undefined} height={620} />;
    if (expandedChartId === "topMunicipios") return <ChartRenderer option={topMunicipiosOption} onError={() => undefined} height={620} />;
    return null;
  }, [
    ageGenderOption,
    boxOption,
    expandedChartId,
    heatmapOption,
    seriesOption,
    topCountriesOption,
    topMunicipiosOption,
    treemapOption,
  ]);

  const activeExpandedMeta = expandedChartId ? expandedChartMeta[expandedChartId] : null;

  return (
    <>
      <div className="space-y-0">
        <section className="relative left-1/2 w-screen -translate-x-1/2 bg-white py-6 md:py-8">
          <div className="mx-auto w-full max-w-[1360px] space-y-4 px-4 md:px-8">
          <div>
            <h2 className="text-2xl font-semibold text-[var(--dashboard-text)] md:text-3xl">{t("section.flows.title")}</h2>
            <p className="text-sm text-[var(--dashboard-muted)]">{t("section.flows.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              chartId="topCountries"
              title={t("chart.topCountries.title")}
              subtitle={t("chart.topCountries.subtitle")}
              onExpand={handleExpand}
              loading={!topCountries}
              empty={
                topCountries && topCountries.rows.length === 0
                  ? {
                      title: t("chart.topCountries.emptyTitle"),
                      message: t("chart.topCountries.emptyMessage"),
                      missingFields: topCountries.missing_fields,
                    }
                  : null
              }
            >
              <ChartRenderer option={topCountriesOption} onError={() => undefined} />
              <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
            </ChartCard>
            <ChartCard
              chartId="topMunicipios"
              title={t("chart.topMunicipios.title")}
              subtitle={t("chart.topMunicipios.subtitle")}
              onExpand={handleExpand}
              loading={!topMunicipiosMov}
              empty={
                topMunicipiosMov && topMunicipiosMov.rows.length === 0
                  ? {
                      title: t("chart.topMunicipios.emptyTitle"),
                      message: t("chart.topMunicipios.emptyMessage"),
                      missingFields: topMunicipiosMov.missing_fields,
                    }
                  : null
              }
            >
              <ChartRenderer option={topMunicipiosOption} onError={() => undefined} />
              <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
            </ChartCard>
            <div className="xl:col-span-2">
              <ChartCard
                chartId="timeseries"
                title={t("chart.timeseries.title")}
                subtitle={t("chart.timeseries.subtitle")}
                onExpand={handleExpand}
                loading={!timeseriesSaldo}
                empty={
                  timeseriesSaldo && timeseriesSaldo.rows.length === 0
                    ? {
                        title: t("chart.timeseries.emptyTitle"),
                        message: t("chart.timeseries.emptyMessage"),
                        missingFields: timeseriesSaldo.missing_fields,
                      }
                    : null
                }
              >
                <ChartRenderer option={seriesOption} onError={() => undefined} />
                <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
              </ChartCard>
            </div>
          </div>
          </div>
        </section>

        <section className="relative left-1/2 w-screen -translate-x-1/2 bg-[#eef0f3] py-6 md:py-8">
          <div className="mx-auto w-full max-w-[1360px] space-y-4 px-4 md:px-8">
          <div>
            <h2 className="text-2xl font-semibold text-[var(--dashboard-text)] md:text-3xl">{t("section.socio.title")}</h2>
            <p className="text-sm text-[var(--dashboard-muted)]">{t("section.socio.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              chartId="ageGender"
              title={t("chart.ageGender.title")}
              subtitle={t("chart.ageGender.subtitle")}
              onExpand={handleExpand}
              loading={!salaryByAgeGender}
              empty={
                salaryByAgeGender && salaryByAgeGender.rows.length === 0
                  ? {
                      title: t("chart.ageGender.emptyTitle"),
                      message: t("chart.ageGender.emptyMessage"),
                      missingFields: salaryByAgeGender.missing_fields,
                    }
                  : null
              }
            >
              <ChartRenderer option={ageGenderOption} onError={() => undefined} height={390} />
              <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
            </ChartCard>
            <ChartCard
              chartId="salaryEducation"
              title={t("chart.education.title")}
              subtitle={t("chart.education.subtitle")}
              onExpand={handleExpand}
              loading={!salaryBoxByEducation}
              empty={
                salaryBoxByEducation && salaryBoxByEducation.rows.length === 0
                  ? {
                      title: t("chart.education.emptyTitle"),
                      message: t("chart.education.emptyMessage"),
                      missingFields: salaryBoxByEducation.missing_fields,
                    }
                  : null
              }
            >
              <ChartRenderer option={boxOption} onError={() => undefined} />
              <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
            </ChartCard>
            <div className="xl:col-span-2">
              <ChartCard
                chartId="heatmap"
                title={t("chart.heatmap.title")}
                subtitle={t("chart.heatmap.subtitle")}
                onExpand={handleExpand}
                loading={!heatmapSalarySectorAge}
                empty={
                  heatmapSalarySectorAge &&
                  (heatmapSalarySectorAge.rows.length === 0 || heatmapSalarySectorAge.cols.length === 0)
                    ? {
                        title: t("chart.heatmap.emptyTitle"),
                        message: t("chart.heatmap.emptyMessage"),
                        missingFields: heatmapSalarySectorAge.missing_fields,
                      }
                    : null
                }
              >
                <ChartRenderer option={heatmapOption} onError={() => undefined} />
                <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
              </ChartCard>
            </div>
          </div>
          </div>
        </section>

        <section className="relative left-1/2 w-screen -translate-x-1/2 bg-white py-6 md:py-8">
          <div className="mx-auto w-full max-w-[1360px] space-y-4 px-4 md:px-8">
          <div>
            <h2 className="text-2xl font-semibold text-[var(--dashboard-text)] md:text-3xl">{t("section.sector.title")}</h2>
            <p className="text-sm text-[var(--dashboard-muted)]">{t("section.sector.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <ChartCard
              chartId="treemap"
              title={t("chart.treemap.title")}
              headerExtra={
                <div className="mr-1 inline-flex items-center gap-2">
                  <span className="text-xs font-medium text-[var(--dashboard-muted)]">{t("scale.advanced")}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={treemapAdvancedEnabled}
                    aria-label={t("scale.advanced")}
                    onClick={() => setTreemapAdvancedEnabled((prev) => !prev)}
                    className={`focus-ring relative inline-flex h-5 w-10 items-center rounded-full transition ${
                      treemapAdvancedEnabled ? "bg-[var(--dashboard-primary)]" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                        treemapAdvancedEnabled ? "translate-x-5" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              }
              subtitle={
                mockEnabled
                  ? t("chart.treemap.subtitleMock")
                  : t("chart.treemap.subtitle")
              }
              onExpand={handleExpand}
              loading={!mockEnabled && !treemapSectorCountry}
              error={treemapPrepared.error || treemapError}
              empty={
                !treemapPrepared.error && treemapPrepared.empty
                  ? {
                      title: t("chart.treemap.emptyTitle"),
                      message: treemapPrepared.empty,
                    }
                  : null
              }
            >
              {treemapPrepared.salaryMissing ? (
                <EmptyState
                  title={t("chart.treemap.salaryMissingTitle")}
                  message={t("chart.treemap.salaryMissingMessage")}
                />
              ) : null}
              {!treemapPrepared.salaryMissing &&
              typeof treemapPrepared.globalMin === "number" &&
              typeof treemapPrepared.globalMax === "number" &&
              typeof treemapPrepared.robustMin === "number" &&
              typeof treemapPrepared.robustMax === "number" &&
              treemapCustomRange ? (
                <ColorScaleControls
                  showToggle={false}
                  advancedEnabled={treemapAdvancedEnabled}
                  onAdvancedEnabledChange={setTreemapAdvancedEnabled}
                  scaleMode={treemapScaleMode}
                  onScaleModeChange={setTreemapScaleMode}
                  globalMin={Number(treemapPrepared.globalMin)}
                  globalMax={Number(treemapPrepared.globalMax)}
                  robustMin={Number(treemapPrepared.robustMin)}
                  robustMax={Number(treemapPrepared.robustMax)}
                  customMin={treemapCustomRange.min}
                  customMax={treemapCustomRange.max}
                  onCustomRangeChange={setTreemapCustomRange}
                  activeMin={treemapScale.min}
                  activeMax={treemapScale.max}
                />
              ) : null}
              <ChartRenderer onError={setTreemapError} option={treemapOption} height={480} />
              <p className="mt-2 text-xs text-slate-600">{t("chart.source")}</p>
            </ChartCard>
          </div>
          </div>
        </section>
      </div>
      <FullscreenChartModal
        isOpen={Boolean(expandedChartId)}
        title={activeExpandedMeta?.title ?? t("chart.fallbackTitle")}
        subtitle={activeExpandedMeta?.subtitle}
        onClose={handleCloseExpanded}
        returnFocusTo={expandTrigger}
      >
        {expandedChartContent}
      </FullscreenChartModal>
    </>
  );
}
