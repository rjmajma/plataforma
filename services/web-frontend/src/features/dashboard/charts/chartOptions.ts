import type {
  HeatmapSalarySectorAge,
  SalaryAgeGenderRow,
  SalaryBoxEducationRow,
  TimeseriesSaldoRow,
  TopBottomRow,
  TopCountryRow,
} from "../../../lib/api/schemas";
import type { EmptyAwareRows } from "../../../lib/api/client";
import { educationLabelInfo, faixaEtariaOrder, normalizeText } from "./chartHelpers";
import type { I18n } from "../../../i18n/context";

/** The parts of the i18n context the chart builders need. */
export type ChartI18n = Pick<I18n, "lang" | "t" | "label" | "num" | "money" | "month">;

const wholeReais = { maximumFractionDigits: 0, minimumFractionDigits: 0 };

export function buildTopCountriesOption(topCountries: EmptyAwareRows<TopCountryRow> | null, i18n: ChartI18n) {
  const sortedRows = [...(topCountries?.rows ?? [])].sort((a, b) => b.total - a.total);
  return {
    darkMode: true,
    backgroundColor: "transparent",
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: {
      type: "value",
      axisLabel: { color: "#334155" },
      splitLine: { lineStyle: { color: "rgba(51,65,85,0.12)" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: sortedRows.map((r) => i18n.label("pais", r.pais)),
      axisLabel: { color: "#334155" },
    },
    series: [{ type: "bar", data: sortedRows.map((r) => r.total), itemStyle: { color: "#86efac" } }],
    grid: { left: 100, right: 16, top: 16, bottom: 16 },
  };
}

export function buildAgeGenderOption(salaryByAgeGender: EmptyAwareRows<SalaryAgeGenderRow> | null, i18n: ChartI18n) {
  const rows = salaryByAgeGender?.rows ?? [];
  const sexes = [...new Set(rows.map((r) => r.sexo))];
  const faixas = [...new Set(rows.map((r) => r.faixa_etaria))].sort(
    (a, b) => faixaEtariaOrder(a) - faixaEtariaOrder(b) || a.localeCompare(b)
  );
  return {
    darkMode: true,
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis",
      valueFormatter: (value: number | string) => i18n.money(Number(value), wholeReais),
    },
    legend: {
      data: sexes.map((sexo) => i18n.label("sexo", sexo)),
      left: "center",
      bottom: 6,
      orient: "horizontal",
      textStyle: { color: "#334155" },
    },
    xAxis: {
      type: "category",
      data: faixas.map((faixa) => i18n.label("faixa_etaria", faixa)),
      axisLabel: { color: "#334155", interval: 0, rotate: 16, hideOverlap: true },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#334155",
        formatter: (value: number) => i18n.money(value, wholeReais),
      },
      splitLine: { lineStyle: { color: "rgba(51,65,85,0.12)" } },
    },
    series: sexes.map((sexo) => ({
      type: "bar",
      name: i18n.label("sexo", sexo),
      data: faixas.map((faixa) => {
        const salario = rows.find((r) => r.sexo === sexo && r.faixa_etaria === faixa)?.salario_medio ?? 0;
        return Math.ceil(salario);
      }),
      itemStyle: {
        color: /feminino/i.test(sexo) ? "#93c5fd" : "#86efac",
      },
    })),
    grid: { left: 56, right: 16, top: 24, bottom: 110, containLabel: true },
  };
}

export function buildBoxOption(salaryBoxByEducation: EmptyAwareRows<SalaryBoxEducationRow> | null, i18n: ChartI18n) {
  const rows = (salaryBoxByEducation?.rows ?? [])
    .map((row) => {
      const { order, shortLabel } = educationLabelInfo(row.nivel_instrucao, i18n.lang);
      return { ...row, order, shortLabel };
    })
    .sort((a, b) => a.order - b.order || a.nivel_instrucao.localeCompare(b.nivel_instrucao));

  const postgraduateIndex = rows.findIndex((row) => normalizeText(row.nivel_instrucao).includes("pos"));
  return {
    darkMode: false,
    backgroundColor: "transparent",
    textStyle: { fontFamily: "Open Sans, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif", color: "#0f172a" },
    tooltip: {
      trigger: "item",
      backgroundColor: "#ffffff",
      borderColor: "#cbd5e1",
      borderWidth: 1,
      textStyle: { color: "#0f172a" },
      formatter: (params: { dataIndex?: number }) => {
        const index = params.dataIndex ?? 0;
        const row = rows[index];
        if (!row) return "";
        return [
          `<b>${i18n.label("nivel_instrucao", row.nivel_instrucao)}</b>`,
          `${i18n.t("tooltip.n")}: ${i18n.num(row.total)}`,
          `${i18n.t("tooltip.min")}: ${i18n.money(row.min_salary, wholeReais)}`,
          `${i18n.t("tooltip.q1")}: ${i18n.money(row.q1_salary, wholeReais)}`,
          `${i18n.t("tooltip.median")}: ${i18n.money(row.median_salary, wholeReais)}`,
          `${i18n.t("tooltip.q3")}: ${i18n.money(row.q3_salary, wholeReais)}`,
          `${i18n.t("tooltip.max")}: ${i18n.money(row.max_salary, wholeReais)}`,
        ].join("<br/>");
      },
    },
    xAxis: {
      type: "category",
      data: rows.map((r) => r.shortLabel),
      axisTick: { alignWithLabel: true },
      axisLine: { lineStyle: { color: "#334155" } },
      axisLabel: {
        color: "#334155",
        interval: 0,
        rotate: 0,
        lineHeight: 16,
        fontSize: 12,
        margin: 14,
        hideOverlap: false,
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: "#334155",
        formatter: (value: number) => i18n.money(value, wholeReais),
      },
      splitLine: {
        show: true,
        lineStyle: { color: "rgba(51,65,85,0.12)", width: 1 },
      },
    },
    series: [
      {
        type: "boxplot",
        data: rows.map((r) => [r.min_salary, r.q1_salary, r.median_salary, r.q3_salary, r.max_salary]),
        boxWidth: ["35%", "55%"],
        itemStyle: {
          color: "rgba(2, 132, 199, 0.62)",
          borderColor: "#075985",
          borderWidth: 1.8,
        },
        lineStyle: {
          color: "#0c4a6e",
          width: 1.8,
        },
      },
      {
        type: "scatter",
        data: rows.map((r, i) => [i, r.median_salary]),
        symbol: "circle",
        symbolSize: 9,
        itemStyle: {
          color: "#b91c1c",
          borderColor: "#7f1d1d",
          borderWidth: 1.2,
        },
        tooltip: { show: false },
        z: 4,
        silent: true,
      },
    ],
    visualMap:
      postgraduateIndex >= 0
        ? {
            show: false,
            dimension: 0,
            pieces: [{ value: postgraduateIndex, color: "rgba(245, 158, 11, 0.76)" }],
            outOfRange: { color: "rgba(2, 132, 199, 0.62)" },
            seriesIndex: 0,
          }
        : undefined,
    grid: { left: 84, right: 22, top: 24, bottom: 78 },
  };
}

export function buildSeriesOption(timeseriesSaldo: EmptyAwareRows<TimeseriesSaldoRow> | null, i18n: ChartI18n) {
  return {
    darkMode: true,
    backgroundColor: "transparent",
    tooltip: { trigger: "axis" },
    xAxis: {
      type: "category",
      data: (timeseriesSaldo?.rows ?? []).map((r) => i18n.month(r.competenciamov)),
      axisLabel: { color: "#334155" },
    },
    yAxis: {
      type: "value",
      axisLabel: { color: "#334155" },
      splitLine: { lineStyle: { color: "rgba(51,65,85,0.12)" } },
    },
    series: [
      {
        type: "line",
        name: i18n.t("tooltip.saldo"),
        smooth: true,
        data: (timeseriesSaldo?.rows ?? []).map((r) => r.saldo_sum),
        areaStyle: {},
      },
    ],
    grid: { left: 56, right: 16, top: 20, bottom: 32 },
  };
}

export function buildHeatmapOption(heatmapSalarySectorAge: HeatmapSalarySectorAge | null, i18n: ChartI18n) {
  const cols = heatmapSalarySectorAge?.cols ?? [];
  const rows = heatmapSalarySectorAge?.rows ?? [];
  const values = heatmapSalarySectorAge?.values ?? [];
  const sortedColIndexes = cols
    .map((label, index) => ({ label, index, order: faixaEtariaOrder(label) }))
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
    .map((item) => item.index);
  const sortedCols = sortedColIndexes.map((idx) => cols[idx]);
  const sortedValues = values.map((row) => sortedColIndexes.map((idx) => row[idx]));

  return {
    darkMode: true,
    backgroundColor: "transparent",
    tooltip: { position: "top" },
    xAxis: {
      type: "category",
      data: sortedCols.map((faixa) => i18n.label("faixa_etaria", faixa)),
      axisLabel: { color: "#334155", rotate: 20 },
    },
    yAxis: { type: "category", data: rows.map((secao) => i18n.label("secao", secao)), axisLabel: { color: "#334155" } },
    visualMap: {
      min: 0,
      max: 5000,
      calculable: true,
      orient: "horizontal",
      left: "center",
      bottom: 14,
      textStyle: { color: "#334155" },
    },
    series: [
      {
        type: "heatmap",
        data: sortedValues.flatMap((row, i) => row.map((value, j) => [j, i, value ?? 0])) ?? [],
        emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,0.3)" } },
      },
    ],
    grid: { left: 100, right: 16, top: 20, bottom: 92 },
  };
}

export function buildTopMunicipiosOption(topMunicipiosMov: EmptyAwareRows<TopBottomRow> | null, i18n: ChartI18n) {
  const sortedRows = [...(topMunicipiosMov?.rows ?? [])].sort((a, b) => b.saldo_sum - a.saldo_sum);
  return {
    darkMode: true,
    backgroundColor: "transparent",
    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
    xAxis: {
      type: "value",
      axisLabel: { color: "#334155" },
      splitLine: { lineStyle: { color: "rgba(51,65,85,0.12)" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: sortedRows.map((r) => r.municipio),
      axisLabel: { color: "#334155" },
    },
    series: [
      { type: "bar", name: i18n.t("tooltip.saldo"), data: sortedRows.map((r) => r.saldo_sum), itemStyle: { color: "#38bdf8" } },
    ],
    grid: { left: 140, right: 16, top: 20, bottom: 20 },
  };
}

export function buildTreemapOption(
  treemapData: Array<Record<string, unknown>> | undefined,
  treemapScale: { min: number; max: number },
  i18n: ChartI18n
) {
  return {
    darkMode: true,
    backgroundColor: "transparent",
    tooltip: {
      formatter: (info: { name: string; value: number | number[]; data: { salario?: number | null; secao?: string } }) => {
        const freq = Array.isArray(info.value) ? info.value[0] : info.value;
        const salarioVal = info.data?.salario;
        const salarioStr =
          salarioVal == null || !Number.isFinite(salarioVal)
            ? i18n.t("tooltip.salaryNotReported")
            : i18n.money(Number(salarioVal));
        const secao = info.data?.secao;
        const titulo = secao && secao !== info.name ? `${secao} › ${info.name}` : info.name;
        return `${titulo}<br/>${i18n.t("tooltip.frequency")}: ${i18n.num(Number(freq))}<br/>${i18n.t("tooltip.meanSalary")}: ${salarioStr}`;
      },
    },
    visualMap: {
      show: false,
      type: "continuous",
      min: Number(treemapScale.min),
      max: Number(treemapScale.max),
      dimension: 1,
      seriesIndex: 0,
      calculable: false,
      realtime: false,
      precision: 0,
      inRange: { color: ["#440154", "#3b528b", "#21918c", "#5ec962", "#fde725"] },
      outOfRange: { color: ["#334155"] },
      formatter: (value: number) => i18n.money(value, wholeReais),
    },
    series: [
      {
        type: "treemap",
        roam: false,
        nodeClick: false,
        leafDepth: 2,
        visualDimension: 1,
        colorMappingBy: "value",
        visibleMin: 1,
        sort: "desc",
        breadcrumb: { show: false },
        label: {
          color: "#e2e8f0",
          overflow: "truncate",
          fontSize: 12,
          formatter: "{b}",
        },
        upperLabel: { show: false },
        levels: [
          {
            itemStyle: {
              borderColor: "#334155",
              borderWidth: 1,
              gapWidth: 1,
            },
            upperLabel: { show: false },
          },
          {
            itemStyle: {
              borderColor: "#334155",
              borderWidth: 1,
              gapWidth: 1,
            },
            label: {
              show: true,
              color: "#e2e8f0",
            },
          },
        ],
        data: treemapData,
      },
    ],
  };
}

// ---- Labor demand ------------------------------------------------------------------------

type DemandRow = {
  ocupacion: string;
  vacantes: number;
  contrataciones: number;
  salario_ofertado: number | null;
  salario_contratacion: number | null;
};

export function buildOccupationDemandOption(rows: DemandRow[], i18n: ChartI18n) {
  const sorted = [...rows].sort((a, b) => b.vacantes - a.vacantes);
  const labels = sorted.map((r) => i18n.label("ocupacion", r.ocupacion));
  return {
    backgroundColor: "transparent",
    legend: { top: 0, textStyle: { color: "#334155" } },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: Array<{ dataIndex: number }>) => {
        const r = sorted[params[0]?.dataIndex ?? 0];
        if (!r) return "";
        return [
          `<b>${i18n.label("ocupacion", r.ocupacion)}</b>`,
          `${i18n.t("chart.demand.vacancies")}: ${i18n.num(r.vacantes)}`,
          `${i18n.t("chart.demand.hires")}: ${i18n.num(r.contrataciones)}`,
          `${i18n.t("chart.demand.offeredWage")}: ${i18n.money(r.salario_ofertado, wholeReais)}`,
          `${i18n.t("chart.demand.hireWage")}: ${i18n.money(r.salario_contratacion, wholeReais)}`,
        ].join("<br/>");
      },
    },
    grid: { left: 8, right: 24, top: 36, bottom: 8, containLabel: true },
    xAxis: {
      type: "value",
      axisLabel: { color: "#334155", formatter: (v: number) => i18n.num(v) },
      splitLine: { lineStyle: { color: "rgba(51,65,85,0.12)" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: labels,
      axisLabel: { color: "#334155", width: 210, overflow: "truncate" },
    },
    series: [
      {
        name: i18n.t("chart.demand.vacancies"),
        type: "bar",
        data: sorted.map((r) => r.vacantes),
        itemStyle: { color: "#a5b4fc" },
        barGap: "10%",
      },
      {
        name: i18n.t("chart.demand.hires"),
        type: "bar",
        data: sorted.map((r) => r.contrataciones),
        itemStyle: { color: "#34d399" },
      },
    ],
  };
}

type OccupationRow = {
  ocupacion: string;
  contrataciones: number;
  desvinculaciones: number;
  saldo: number;
  salario_medio: number | null;
};

export function buildTopOccupationsOption(rows: OccupationRow[], i18n: ChartI18n) {
  const sorted = [...rows].sort((a, b) => b.contrataciones - a.contrataciones);
  return {
    backgroundColor: "transparent",
    legend: { top: 0, textStyle: { color: "#334155" } },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: Array<{ dataIndex: number }>) => {
        const r = sorted[params[0]?.dataIndex ?? 0];
        if (!r) return "";
        return [
          `<b>${i18n.label("ocupacion", r.ocupacion)}</b>`,
          `${i18n.t("chart.occupations.hires")}: ${i18n.num(r.contrataciones)}`,
          `${i18n.t("chart.occupations.separations")}: ${i18n.num(r.desvinculaciones)}`,
          `${i18n.t("tooltip.saldo")}: ${i18n.num(r.saldo)}`,
          `${i18n.t("tooltip.meanSalary")}: ${i18n.money(r.salario_medio, wholeReais)}`,
        ].join("<br/>");
      },
    },
    grid: { left: 8, right: 24, top: 36, bottom: 8, containLabel: true },
    xAxis: {
      type: "value",
      axisLabel: { color: "#334155", formatter: (v: number) => i18n.num(Math.abs(v)) },
      splitLine: { lineStyle: { color: "rgba(51,65,85,0.12)" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: sorted.map((r) => i18n.label("ocupacion", r.ocupacion)),
      axisLabel: { color: "#334155", width: 210, overflow: "truncate" },
    },
    series: [
      {
        name: i18n.t("chart.occupations.hires"),
        type: "bar",
        stack: "flow",
        data: sorted.map((r) => r.contrataciones),
        itemStyle: { color: "#34d399" },
      },
      {
        name: i18n.t("chart.occupations.separations"),
        type: "bar",
        stack: "flow",
        data: sorted.map((r) => -r.desvinculaciones),
        itemStyle: { color: "#fda4af" },
      },
    ],
  };
}

export function buildOccupationByCountryOption(
  data: { rows: string[]; cols: string[]; values: Array<Array<number | null>> },
  i18n: ChartI18n
) {
  // Countries across the top, occupations down the side (long names read better there).
  const countries = data.rows;
  const occupations = data.cols;
  const points: Array<[number, number, number]> = [];
  let max = 0;
  data.values.forEach((row, ci) =>
    row.forEach((v, oi) => {
      if (v == null) return;
      points.push([ci, oi, v]);
      max = Math.max(max, v);
    })
  );
  return {
    backgroundColor: "transparent",
    tooltip: {
      formatter: (p: { value: [number, number, number] }) => {
        const [ci, oi, v] = p.value;
        const country = i18n.label("pais", countries[ci] ?? "");
        return `<b>${i18n.label("ocupacion", occupations[oi] ?? "")}</b><br/>${i18n.num(v, {
          maximumFractionDigits: 1,
        })}% ${i18n.t("chart.occCountry.share", { country })}`;
      },
    },
    grid: { left: 8, right: 16, top: 8, bottom: 56, containLabel: true },
    xAxis: {
      type: "category",
      position: "top",
      data: countries.map((c) => i18n.label("pais", c)),
      axisLabel: { color: "#334155" },
      splitArea: { show: true },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: occupations.map((o) => i18n.label("ocupacion", o)),
      axisLabel: { color: "#334155", width: 210, overflow: "truncate" },
      splitArea: { show: true },
    },
    visualMap: {
      min: 0,
      max: Math.max(5, Math.ceil(max)),
      calculable: false,
      orient: "horizontal",
      left: "center",
      bottom: 0,
      itemHeight: 140,
      text: [`${Math.max(5, Math.ceil(max))}%`, "0%"],
      textStyle: { color: "#334155" },
      inRange: { color: ["#eef2ff", "#818cf8", "#3730a3"] },
    },
    series: [
      {
        type: "heatmap",
        // Light text on the darkest cells so the percentages stay readable.
        data: points.map((value) => ({ value, label: { color: value[2] > max * 0.55 ? "#ffffff" : "#0f172a" } })),
        label: {
          show: true,
          formatter: (p: { value: [number, number, number] }) => `${Math.round(p.value[2])}%`,
          fontSize: 11,
        },
        emphasis: { itemStyle: { borderColor: "#0f172a", borderWidth: 1 } },
      },
    ],
  };
}
