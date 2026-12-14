import type { PuzzleClues } from "./types";
/** Clue sequence of filled (===1) runs. Unknown and marked-empty count as unfilled. */
export function getLineClues(cells: readonly number[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (const v of cells) {
    if (v === 1) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  if (run) out.push(run);
  return out;
}
export const lineMatchesClues = (
  cells: readonly number[],
  clues: readonly number[],
): boolean => {
  const got = getLineClues(cells);
  return got.length === clues.length && got.every((v, i) => v === clues[i]);
};
/** sum(clues) + (count - 1) <= n, all positive integers. Empty line is []. */
export const cluesFit = (clues: readonly number[], n: number): boolean =>
  clues.every((c) => Number.isInteger(c) && c > 0) &&
  (clues.length === 0 ||
    clues.reduce((a, b) => a + b, 0) + clues.length - 1 <= n);
/** The UI shows an empty line as 0. */
export const displayClue = (clues: readonly number[]): number[] =>
  clues.length ? [...clues] : [0];
/** board is row-major, length rows*columns. */
export function isPuzzleSolved(
  board: readonly number[],
  p: PuzzleClues,
): boolean {
  if (board.length !== p.rows * p.columns) return false;
  for (let y = 0; y < p.rows; y++)
    if (
      !lineMatchesClues(
        board.slice(y * p.columns, (y + 1) * p.columns),
        p.rowClues[y],
      )
    )
      return false;
  for (let x = 0; x < p.columns; x++) {
    const col: number[] = [];
    for (let y = 0; y < p.rows; y++) col.push(board[y * p.columns + x]);
    if (!lineMatchesClues(col, p.columnClues[x])) return false;
  }
  return true;
}
