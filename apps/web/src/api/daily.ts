export interface DailyPuzzle {
  puzzleId: string;
  puzzleNumber: number;
  dateKey: string;
  serverTime: string;
  resetAt: string;
  size: { rows: number; columns: number };
  difficulty: string;
  clues: { rows: number[][]; columns: number[][] };
}
export class ApiError extends Error {
  constructor(public kind: "missing" | "down") {
    super(kind);
  }
}
const lines = (x: unknown) =>
  Array.isArray(x) &&
  x.every((l) => Array.isArray(l) && l.every((n) => Number.isInteger(n)));
export const isDaily = (x: any): x is DailyPuzzle =>
  !!x &&
  typeof x.puzzleId === "string" &&
  Number.isInteger(x.puzzleNumber) &&
  typeof x.dateKey === "string" &&
  typeof x.serverTime === "string" &&
  typeof x.resetAt === "string" &&
  x.size?.rows > 0 &&
  x.size?.columns > 0 &&
  lines(x.clues?.rows) &&
  lines(x.clues?.columns) &&
  x.clues.rows.length === x.size.rows &&
  x.clues.columns.length === x.size.columns;
const base = (import.meta.env.VITE_API_BASE as string | undefined) ?? "";
export async function fetchDaily(): Promise<DailyPuzzle> {
  let res: Response;
  try {
    res = await fetch(`${base}/api/v1/daily`);
  } catch {
    throw new ApiError("down");
  }
  if (res.status === 404) throw new ApiError("missing");
  if (!res.ok) throw new ApiError("down");
  const data: unknown = await res.json().catch(() => null);
  if (!isDaily(data)) throw new ApiError("down");
  try {
    localStorage.setItem(
      `daily-nono:cached-puzzle:v1:${data.dateKey}`,
      JSON.stringify(data),
    );
  } catch {
    /* ignore */
  }
  return data;
}
export function readCachedPuzzle(todayKey: string): DailyPuzzle | null {
  try {
    const d = JSON.parse(
      localStorage.getItem(`daily-nono:cached-puzzle:v1:${todayKey}`) ?? "null",
    );
    return isDaily(d) && d.dateKey === todayKey ? d : null;
  } catch {
    return null;
  }
}
