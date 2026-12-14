// Usage: tsx scripts/validate-puzzles.ts puzzles.json
// Input: [{ "dateKey": "2026-12-12", "puzzleNumber": 12, "solution": [[0,1,...],...] }, ...]
import { readFileSync } from "node:fs";
import {
  validatePuzzle,
  cluesFromSolution,
  type Cell,
} from "../packages/shared/src/index";
const items = JSON.parse(
  readFileSync(process.argv[2] ?? "puzzles.json", "utf8"),
) as { dateKey: string; puzzleNumber: number; solution: Cell[][] }[];
const seen = new Set<string>();
let bad = 0;
for (const it of items) {
  const errs: string[] = [];
  if (seen.has(it.dateKey)) errs.push("duplicate dateKey");
  seen.add(it.dateKey);
  const r = validatePuzzle({
    rows: it.solution.length,
    columns: it.solution[0]?.length ?? 0,
    solution: it.solution,
    ...cluesFromSolution(it.solution),
  });
  errs.push(...r.errors);
  console.log(
    errs.length ? "FAIL" : "PASS",
    it.dateKey,
    "#" + it.puzzleNumber,
    errs.join("; "),
  );
  if (errs.length) bad++;
}
process.exit(bad ? 1 : 0);
