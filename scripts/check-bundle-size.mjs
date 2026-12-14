// Fails when gzipped initial JS exceeds the budget (README section 16). Usage: node check-bundle-size.mjs <dir> [budgetKB]
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
const dir = process.argv[2] ?? "dist/assets",
  budget = Number(process.argv[3] ?? 150) * 1024;
const js = readdirSync(dir).filter((f) => f.endsWith(".js"));
const total = js.reduce(
  (a, f) => a + gzipSync(readFileSync(join(dir, f))).length,
  0,
);
console.log(
  `JS gzip: ${(total / 1024).toFixed(1)} KB (budget ${budget / 1024} KB)`,
);
process.exit(total > budget ? 1 : 0);
