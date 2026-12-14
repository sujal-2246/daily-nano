import { test } from "node:test";
import assert from "node:assert/strict";
import { toPublicDto } from "../src/services/dto";
test("public DTO has only public fields and never solution or publishing fields", () => {
  const doc = {
    puzzleId: "daily-0042",
    puzzleNumber: 42,
    dateKey: "2026-12-11",
    rows: 2,
    columns: 2,
    rowClues: [[1], [1]],
    columnClues: [[1], [1]],
    difficulty: "easy",
    solutionBits: Buffer.from([9]),
    status: "published",
    publishedAt: new Date(),
    contentVersion: 1,
    _id: "x",
  };
  const dto = toPublicDto(doc, new Date("2026-12-11T12:00:00.000Z"));
  assert.deepEqual(Object.keys(dto).sort(), [
    "clues",
    "dateKey",
    "difficulty",
    "puzzleId",
    "puzzleNumber",
    "resetAt",
    "serverTime",
    "size",
  ]);
  assert.equal(dto.resetAt, "2026-12-12T00:00:00.000Z");
  assert.ok(!JSON.stringify(dto).includes("solution"));
});
