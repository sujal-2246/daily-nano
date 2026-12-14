import { cluesFromSolution } from "../../../packages/shared/src/index";
export const SOLUTION: number[][] = [
  [0, 0, 0, 1, 0, 1, 0, 0, 1, 0],
  [1, 1, 0, 0, 0, 0, 1, 0, 0, 0],
  [1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
  [1, 1, 1, 0, 0, 1, 1, 1, 0, 1],
  [0, 1, 0, 0, 1, 1, 1, 1, 0, 0],
  [1, 1, 0, 0, 0, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 0, 0],
  [1, 1, 0, 1, 1, 0, 1, 1, 0, 0],
  [1, 1, 1, 1, 1, 0, 0, 0, 1, 1],
  [1, 1, 1, 1, 0, 0, 0, 1, 0, 1],
];
export const CLUES = cluesFromSolution(SOLUTION);
/** Body of GET /api/v1/daily for tests; no database needed. */
export function makeDaily(o: {
  dateKey: string;
  number: number;
  serverTime?: string;
}) {
  return {
    puzzleId: `daily-${String(o.number).padStart(4, "0")}`,
    puzzleNumber: o.number,
    dateKey: o.dateKey,
    serverTime: o.serverTime ?? new Date().toISOString(),
    resetAt: new Date(
      Date.parse(o.dateKey + "T00:00:00Z") + 864e5,
    ).toISOString(),
    size: { rows: 10, columns: 10 },
    difficulty: "easy",
    clues: { rows: CLUES.rowClues, columns: CLUES.columnClues },
  };
}
export const today = () => new Date().toISOString().slice(0, 10);
