export type ReportData = {
  headline_score: number;
  first_impression: string;
  red_flags: string[];
  quick_wins: string[];
  role_fit: string[];
  ats_keywords: string[];
  rewritten_summary: string;
};

// Persist across dev HMR by hanging off globalThis
declare global {
  // eslint-disable-next-line no-var
  var __REPORT_STORE__: Map<string, ReportData> | undefined;
}

const store: Map<string, ReportData> =
  globalThis.__REPORT_STORE__ ?? new Map<string, ReportData>();

globalThis.__REPORT_STORE__ = store;

export function saveReport(id: string, data: ReportData) {
  store.set(id, data);
}

export function getReport(id: string): ReportData | undefined {
  return store.get(id);
}
