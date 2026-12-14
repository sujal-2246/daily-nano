import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp, type AppOptions } from "../src/app";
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
  status: "draft",
  contentVersion: 1,
};
async function run(o: AppOptions, fn: (base: string) => Promise<void>) {
  const s = createApp({ rateLimitPerMin: 1000, ...o }).listen(0);
  try {
    await fn(`http://127.0.0.1:${(s.address() as AddressInfo).port}`);
  } finally {
    s.close();
  }
}
test("current UTC date selects the puzzle", async () => {
  const asked: string[] = [];
  await run(
    {
      now: () => new Date("2026-12-11T23:30:00.000Z"),
      findPuzzle: async (k) => {
        asked.push(k);
        return doc as never;
      },
    },
    async (b) => {
      const r = await fetch(b + "/api/v1/daily");
      assert.equal(r.status, 200);
      assert.equal(
        ((await r.json()) as { puzzleNumber: number }).puzzleNumber,
        42,
      );
    },
  );
  assert.deepEqual(asked, ["2026-12-11"]);
});
test("response has only public fields", async () => {
  await run({ findPuzzle: async () => doc as never }, async (b) => {
    const body = (await (await fetch(b + "/api/v1/daily")).json()) as Record<
      string,
      unknown
    >;
    assert.deepEqual(Object.keys(body).sort(), [
      "clues",
      "dateKey",
      "difficulty",
      "puzzleId",
      "puzzleNumber",
      "resetAt",
      "serverTime",
      "size",
    ]);
    assert.ok(!JSON.stringify(body).includes("solution"));
  });
});
test("missing puzzle returns a controlled 404", async () => {
  await run({ findPuzzle: async () => null }, async (b) => {
    const r = await fetch(b + "/api/v1/daily");
    assert.equal(r.status, 404);
    assert.equal(
      ((await r.json()) as { error: { code: string } }).error.code,
      "PUZZLE_UNAVAILABLE",
    );
  });
});
test("lookup errors become a generic 500 without leaking details", async () => {
  await run(
    {
      findPuzzle: async () => {
        throw new Error("secret stack detail");
      },
    },
    async (b) => {
      const r = await fetch(b + "/api/v1/daily"),
        t = await r.text();
      assert.equal(r.status, 500);
      assert.ok(!t.includes("secret"));
    },
  );
});
test("cache lifetime never outlives UTC midnight", async () => {
  await run(
    {
      now: () => new Date("2026-12-11T23:59:40.000Z"),
      findPuzzle: async () => doc as never,
    },
    async (b) => {
      const m = /max-age=(\d+)/.exec(
        (await fetch(b + "/api/v1/daily")).headers.get("cache-control") ?? "",
      );
      assert.ok(m && +m[1] <= 20);
    },
  );
});
test("health check", async () => {
  await run({}, async (b) => {
    const r = await fetch(b + "/api/v1/healthz");
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { status: "ok" });
  });
});
