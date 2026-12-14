import { nextResetAt } from "@daily-nono/shared";
export interface PuzzleDoc {
  puzzleId: string;
  puzzleNumber: number;
  dateKey: string;
  rows: number;
  columns: number;
  rowClues: number[][];
  columnClues: number[][];
  difficulty: string;
}
/** Explicit whitelist: extra fields on the document (solutionBits, status, ...) can never leak. */
export function toPublicDto(d: PuzzleDoc, now: Date) {
  return {
    puzzleId: d.puzzleId,
    puzzleNumber: d.puzzleNumber,
    dateKey: d.dateKey,
    serverTime: now.toISOString(),
    resetAt: nextResetAt(now),
    size: { rows: d.rows, columns: d.columns },
    difficulty: d.difficulty,
    clues: { rows: d.rowClues, columns: d.columnClues },
  };
}
