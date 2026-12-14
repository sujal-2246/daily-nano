// Usage: tsx scripts/generate-puzzles.ts [count=60] [startDate=2026-12-01] > puzzles.json
// Offline generation: every puzzle is checked with the exact solver and kept only if it has exactly one solution.
import {
  validatePuzzle,
  cluesFromSolution,
  type Cell,
} from "../packages/shared/src/index";
const count = Number(process.argv[2] ?? 60),
  start = process.argv[3] ?? "2026-12-01",
  N = 10;
let seed = 2026;
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const out: unknown[] = [];
while (out.length < count) {
  const d = 0.5 + rnd() * 0.15;
  const solution: Cell[][] = Array.from({ length: N }, () =>
    Array.from({ length: N }, () => (rnd() < d ? 1 : 0) as Cell),
  );
  const p = { rows: N, columns: N, solution, ...cluesFromSolution(solution) };
  if (
    p.rowClues.concat(p.columnClues).flat().length < 26 ||
    !validatePuzzle(p).valid
  )
    continue;
  const i = out.length,
    dateKey = new Date(Date.parse(start + "T00:00:00Z") + i * 864e5)
      .toISOString()
      .slice(0, 10);
  out.push({ dateKey, puzzleNumber: i + 1, difficulty: "easy", solution });
}
console.log(JSON.stringify(out));
