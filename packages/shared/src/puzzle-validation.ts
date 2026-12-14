import { cluesFit, getLineClues, lineMatchesClues } from "./clues";
import type { Puzzle, ValidationResult } from "./types";

const cache = new Map<string, number[][]>();
/** All 0/1 arrays of length n whose runs equal clues. */
export function linePatterns(clues: readonly number[], n: number): number[][] {
  const key = clues.join(",") + "|" + n;
  const hit = cache.get(key);
  if (hit) return hit;
  const out: number[][] = [];
  const rec = (i: number, pos: number, cur: number[]): void => {
    if (i === clues.length) {
      out.push(cur.concat(Array(n - cur.length).fill(0)));
      return;
    }
    const c = clues[i];
    const rest = clues.slice(i + 1).reduce((a, b) => a + b + 1, 0);
    for (let s = pos; s <= n - c - rest; s++) {
      const next = cur.concat(Array(s - cur.length).fill(0), Array(c).fill(1));
      rec(i + 1, s + c + 1, i < clues.length - 1 ? next.concat([0]) : next);
    }
  };
  rec(0, 0, []);
  cache.set(key, out);
  return out;
}

/** Exact solution counter; stops once `limit` solutions are found. */
export function countSolutions(
  rowClues: number[][],
  columnClues: number[][],
  limit = 2,
): number {
  const R = rowClues.length,
    C = columnClues.length;
  const rp = rowClues.map((c) => linePatterns(c, C));
  const cp = columnClues.map((c) => linePatterns(c, R));
  let count = 0;
  const propagate = (g: Int8Array): boolean => {
    for (let changed = true; changed; ) {
      changed = false;
      for (let y = 0; y < R; y++) {
        const ok = rp[y].filter((p) =>
          p.every((v, x) => g[y * C + x] === -1 || g[y * C + x] === v),
        );
        if (!ok.length) return false;
        for (let x = 0; x < C; x++)
          if (g[y * C + x] === -1 && ok.every((p) => p[x] === ok[0][x])) {
            g[y * C + x] = ok[0][x];
            changed = true;
          }
      }
      for (let x = 0; x < C; x++) {
        const ok = cp[x].filter((p) =>
          p.every((v, y) => g[y * C + x] === -1 || g[y * C + x] === v),
        );
        if (!ok.length) return false;
        for (let y = 0; y < R; y++)
          if (g[y * C + x] === -1 && ok.every((p) => p[y] === ok[0][y])) {
            g[y * C + x] = ok[0][y];
            changed = true;
          }
      }
    }
    return true;
  };
  const search = (g: Int8Array): void => {
    if (count >= limit || !propagate(g)) return;
    const i = g.indexOf(-1);
    if (i < 0) {
      count++;
      return;
    }
    for (const v of [0, 1]) {
      const h = g.slice();
      h[i] = v;
      search(h);
    }
  };
  search(new Int8Array(R * C).fill(-1));
  return count;
}

export function validatePuzzle(p: Puzzle): ValidationResult {
  const errors: string[] = [];
  if (
    p.solution.length !== p.rows ||
    p.solution.some((r) => r.length !== p.columns)
  )
    errors.push("solution dimensions do not match declared size");
  if (p.rowClues.length !== p.rows || p.columnClues.length !== p.columns)
    errors.push("clue count does not match declared size");
  if (errors.length) return { valid: false, errors, solutionCount: 0 };
  p.rowClues.forEach((c, y) => {
    if (!cluesFit(c, p.columns)) errors.push(`row ${y + 1} clue does not fit`);
    if (!lineMatchesClues(p.solution[y], c))
      errors.push(`row ${y + 1} clue does not match solution`);
  });
  p.columnClues.forEach((c, x) => {
    if (!cluesFit(c, p.rows)) errors.push(`column ${x + 1} clue does not fit`);
    if (
      !lineMatchesClues(
        p.solution.map((r) => r[x]),
        c,
      )
    )
      errors.push(`column ${x + 1} clue does not match solution`);
  });
  if (errors.length) return { valid: false, errors, solutionCount: 0 };
  const solutionCount = countSolutions(p.rowClues, p.columnClues, 2);
  if (solutionCount === 0) errors.push("puzzle has no solution");
  if (solutionCount > 1) errors.push("puzzle has more than one solution");
  return { valid: errors.length === 0, errors, solutionCount };
}
export const cluesFromSolution = (solution: number[][]) => ({
  rowClues: solution.map((r) => getLineClues(r)),
  columnClues: (solution[0] ?? []).map((_, x) =>
    getLineClues(solution.map((r) => r[x])),
  ),
});
