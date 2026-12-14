export interface Progress {
  version: 1;
  cellStates: number[];
  elapsedMs: number;
  started: boolean;
  completedAt: string | null;
}
const get = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const set = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};
export function loadProgress(puzzleId: string, size: number): Progress {
  try {
    const p = JSON.parse(get(`daily-nono:progress:v1:${puzzleId}`) ?? "null");
    if (
      p?.version === 1 &&
      Array.isArray(p.cellStates) &&
      p.cellStates.length === size &&
      p.cellStates.every((v: unknown) => v === 0 || v === 1 || v === 2) &&
      Number.isFinite(p.elapsedMs)
    )
      return {
        version: 1,
        cellStates: p.cellStates,
        elapsedMs: p.elapsedMs,
        started: !!p.started,
        completedAt: typeof p.completedAt === "string" ? p.completedAt : null,
      };
  } catch {
    /* fall through to a safe reset */
  }
  return {
    version: 1,
    cellStates: Array(size).fill(0),
    elapsedMs: 0,
    started: false,
    completedAt: null,
  };
}
export const saveProgress = (id: string, p: Progress) =>
  set(`daily-nono:progress:v1:${id}`, JSON.stringify(p));
export function loadStats(): string[] {
  try {
    const s = JSON.parse(get("daily-nono:stats:v1") ?? "null");
    if (s?.version === 1 && Array.isArray(s.days))
      return s.days.filter((d: unknown) => typeof d === "string");
  } catch {
    /* ignore */
  }
  return [];
}
export function addDay(days: string[], key: string): string[] {
  const n = days.includes(key) ? days : [...days, key];
  set("daily-nono:stats:v1", JSON.stringify({ version: 1, days: n }));
  return n;
}
const addD = (k: string, n: number) =>
  new Date(Date.parse(k + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export function streak(days: string[], today: string): number {
  const d = new Set(days);
  let k = d.has(today) ? today : addD(today, -1),
    n = 0;
  while (d.has(k)) {
    n++;
    k = addD(k, -1);
  }
  return n;
}
export const hintDismissed = () => get("daily-nono:hint-dismissed:v1") === "1";
export const dismissHint = () => set("daily-nono:hint-dismissed:v1", "1");
