// Usage: tsx --env-file=.env scripts/import-puzzles.ts puzzles.json   (npm run import-puzzles -- puzzles.json)
// Re-validates every puzzle (including uniqueness) and refuses to import if any fail.
import { readFileSync } from "node:fs";
import mongoose from "mongoose";
import {
  validatePuzzle,
  cluesFromSolution,
  type Cell,
} from "../packages/shared/src/index";
import { PuzzleModel } from "../apps/api/src/models/Puzzle";
type Item = {
  dateKey: string;
  puzzleNumber: number;
  difficulty: "easy" | "medium" | "hard";
  solution: Cell[][];
};
const items = JSON.parse(
  readFileSync(process.argv[2] ?? "puzzles.json", "utf8"),
) as Item[];
const docs = items.map((it) => {
  const rows = it.solution.length,
    columns = it.solution[0].length,
    clues = cluesFromSolution(it.solution);
  const v = validatePuzzle({ rows, columns, solution: it.solution, ...clues });
  if (!v.valid)
    throw new Error(
      `#${it.puzzleNumber} ${it.dateKey}: ${v.errors.join("; ")}`,
    );
  const bits = Buffer.alloc(Math.ceil((rows * columns) / 8));
  it.solution.flat().forEach((c, i) => {
    if (c) bits[i >> 3] |= 1 << (i & 7);
  });
  return {
    puzzleId: `daily-${String(it.puzzleNumber).padStart(4, "0")}`,
    puzzleNumber: it.puzzleNumber,
    dateKey: it.dateKey,
    rows,
    columns,
    ...clues,
    solutionBits: bits,
    difficulty: it.difficulty,
    status: "published",
    contentVersion: 1,
    publishedAt: new Date(),
  };
});
async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(uri);
  await PuzzleModel.bulkWrite(
    docs.map((d) => ({
      updateOne: {
        filter: { dateKey: d.dateKey },
        update: { $set: d },
        upsert: true,
      },
    })),
  );
  console.log(
    `Imported ${docs.length} validated puzzles (${docs[0].dateKey} to ${docs.at(-1)!.dateKey}).`,
  );
  await mongoose.disconnect();
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
