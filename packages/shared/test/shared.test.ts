import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getLineClues,
  lineMatchesClues,
  isPuzzleSolved,
  displayClue,
  cluesFit,
  utcDateKey,
  nextResetAt,
  validatePuzzle,
  cluesFromSolution,
  countSolutions,
} from "../src/index";
import type { Puzzle, Cell } from "../src/index";

const mk = (solution: Cell[][]): Puzzle => ({
  rows: solution.length,
  columns: solution[0].length,
  solution,
  ...cluesFromSolution(solution),
});

test("line clues: empty, full, mixed", () => {
  assert.deepEqual(getLineClues([0, 0, 0]), []);
  assert.deepEqual(getLineClues([1, 1, 1]), [3]);
  assert.deepEqual(getLineClues([1, 1, 1, 0, 1, 1]), [3, 2]);
  assert.deepEqual(getLineClues([1, 2, 1, 0]), [1, 1]); // marked-empty (2) counts as unfilled
});
test("clue matching and empty-line display", () => {
  assert.ok(lineMatchesClues([1, 0, 1], [1, 1]));
  assert.ok(!lineMatchesClues([1, 1, 0], [1, 1]));
  assert.ok(lineMatchesClues([0, 0], []));
  assert.deepEqual(displayClue([]), [0]);
});
test("clue fit rule", () => {
  assert.ok(cluesFit([2, 3], 6));
  assert.ok(!cluesFit([2, 3], 5));
  assert.ok(cluesFit([], 5));
  assert.ok(!cluesFit([0], 5));
});
test("isPuzzleSolved: correct vs incorrect; unknown and marked-empty both unfilled", () => {
  const p = mk([
    [1, 1, 0],
    [0, 0, 0],
    [1, 0, 1],
  ]);
  assert.ok(isPuzzleSolved([1, 1, 0, 0, 0, 0, 1, 0, 1], p));
  assert.ok(isPuzzleSolved([1, 1, 2, 2, 2, 2, 1, 2, 1], p));
  assert.ok(!isPuzzleSolved([1, 1, 0, 0, 0, 0, 1, 1, 1], p));
  assert.ok(!isPuzzleSolved([1, 1], p));
});
test("UTC date key and reset", () => {
  const d = new Date("2026-12-11T23:59:59.000Z");
  assert.equal(utcDateKey(d), "2026-12-11");
  assert.equal(nextResetAt(d), "2026-12-12T00:00:00.000Z");
});
test("unique puzzle is accepted", () => {
  const v = validatePuzzle(
    mk([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]),
  );
  assert.equal(v.valid, true);
  assert.equal(v.solutionCount, 1);
  assert.equal(
    validatePuzzle(
      mk([
        [1, 0, 1, 1, 0],
        [0, 1, 1, 0, 0],
        [1, 1, 0, 0, 1],
        [0, 0, 1, 1, 1],
        [1, 0, 0, 1, 0],
      ]),
    ).solutionCount >= 1,
    true,
  );
});
test("known ambiguous puzzle (2x2 diagonal swap) is rejected", () => {
  const v = validatePuzzle(
    mk([
      [1, 0],
      [0, 1],
    ]),
  );
  assert.equal(v.valid, false);
  assert.equal(v.solutionCount, 2);
  assert.match(v.errors.join(), /more than one/);
});
test("mismatched clues and impossible clues are rejected", () => {
  const p = mk([
    [1, 0],
    [0, 1],
  ]);
  p.rowClues[0] = [2, 2];
  assert.equal(validatePuzzle(p).valid, false);
  assert.equal(countSolutions([[1]], [[]], 2), 0);
});
