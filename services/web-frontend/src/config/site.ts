/**
 * Site-wide settings. Change these (or the matching VITE_ variables) to point the
 * platform at another city or state.
 */
const env = import.meta.env;

export const SITE = {
  name: "Mapa del Empleo",
  /** Shown in chart subtitles and the page subtitle. */
  regionName: (env.VITE_REGION_NAME as string | undefined)?.trim() || "Paraná",
  /** Shows the "demo data" badge and notice. Set VITE_DEMO_DATA=false for real data. */
  demoData: (env.VITE_DEMO_DATA ?? "true") !== "false",
  /** Must match MIN_CELL_SIZE in the API; only used for the notice text. */
  minCellSize: Number(env.VITE_MIN_CELL_SIZE ?? 5),
  /** Credit to the original platform. */
  originalRepoUrl: "https://github.com/gutsiak-tech/plataforma",
};
