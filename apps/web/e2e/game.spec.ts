import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { S } from "../src/strings/en";
import { SOLUTION, makeDaily, today } from "./fixture";

async function mock(
  page: Page,
  make = () => makeDaily({ dateKey: today(), number: 12 }),
) {
  const state = { calls: 0 };
  await page.route("**/api/v1/daily", (r) => {
    state.calls++;
    return r.fulfill({ json: make() });
  });
  return state;
}
const cell = (page: Page, x: number, y: number) =>
  page.locator(`.cell[data-x="${x}"][data-y="${y}"]`);
const filled = SOLUTION.flatMap((row, y) =>
  row.map((v, x) => (v ? [x, y] : null)),
).filter((c): c is number[] => !!c);

test("loads cleanly with exactly one puzzle request and no console errors (G1)", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const st = await mock(page);
  await page.goto("/");
  await expect(page.locator(".cell")).toHaveCount(100);
  await expect(page.getByText(S.puzzle.number(12))).toBeVisible();
  expect(errors).toEqual([]);
  expect(st.calls).toBe(1);
});
test("moves persist across a refresh", async ({ page }) => {
  await mock(page);
  await page.goto("/");
  await cell(page, 0, 0).click();
  await cell(page, 1, 0).click();
  await expect(cell(page, 0, 0)).toHaveAttribute("data-v", "1");
  await page.reload();
  await expect(cell(page, 0, 0)).toHaveAttribute("data-v", "1");
  await expect(cell(page, 1, 0)).toHaveAttribute("data-v", "1");
});
test("solving with the mouse shows the completion state", async ({ page }) => {
  await mock(page);
  await page.goto("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  for (const [x, y] of filled) await cell(page, x, y).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("button", { name: S.completion.share }),
  ).toBeVisible();
});
test("solving with only the keyboard", async ({ page }) => {
  await mock(page);
  await page.goto("/");
  await cell(page, 0, 0).focus();
  for (let y = 0; y < 10; y++) {
    const xs =
      y % 2 === 0 ? [...Array(10).keys()] : [...Array(10).keys()].reverse();
    for (let i = 0; i < 10; i++) {
      if (SOLUTION[y][xs[i]]) await page.keyboard.press("Space");
      if (i < 9)
        await page.keyboard.press(y % 2 === 0 ? "ArrowRight" : "ArrowLeft");
    }
    if (y < 9) await page.keyboard.press("ArrowDown");
  }
  await expect(page.getByRole("dialog")).toBeVisible();
});
for (const width of [320, 768, 1440])
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await mock(page);
    await page.goto("/");
    await expect(page.locator(".cell")).toHaveCount(100);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("crossing UTC midnight loads the next puzzle", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-11T23:59:58.000Z") });
  let n = 0;
  await page.route("**/api/v1/daily", (r) => {
    n++;
    return r.fulfill({
      json:
        n === 1
          ? makeDaily({
              dateKey: "2026-12-11",
              number: 1,
              serverTime: "2026-12-11T23:59:58.000Z",
            })
          : makeDaily({
              dateKey: "2026-12-12",
              number: 2,
              serverTime: "2026-12-12T00:00:01.000Z",
            }),
    });
  });
  await page.goto("/");
  await expect(page.getByText(S.puzzle.number(1))).toBeVisible();
  await page.clock.runFor(3000);
  await expect(page.getByText(S.puzzle.number(2))).toBeVisible();
});
test("offline with a cached puzzle is labelled and recoverable", async ({
  page,
}) => {
  await mock(page);
  await page.goto("/");
  await expect(page.locator(".cell")).toHaveCount(100);
  await page.unroute("**/api/v1/daily");
  await page.route("**/api/v1/daily", (r) => r.abort());
  await page.reload();
  await expect(page.getByText(S.state.cached)).toBeVisible();
  await expect(page.getByRole("button", { name: S.state.retry })).toBeVisible();
});
test("API down with no cache shows an error with a retry action", async ({
  page,
}) => {
  await page.route("**/api/v1/daily", (r) => r.abort());
  await page.goto("/");
  await expect(page.getByText(S.state.down)).toBeVisible();
  await expect(page.getByRole("button", { name: S.state.retry })).toBeVisible();
});
test("no automated accessibility violations", async ({ page }) => {
  await mock(page);
  await page.goto("/");
  await expect(page.locator(".cell")).toHaveCount(100);
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

for (const scheme of ["light", "dark"] as const)
  test(`no accessibility violations with a finished line (${scheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await mock(page);
    await page.goto("/");
    await expect(page.locator(".cell")).toHaveCount(100);
    for (let x = 0; x < 10; x++)
      if (SOLUTION[0][x]) await cell(page, x, 0).click();
    await expect(page.locator(".rc.ok").first()).toBeVisible();
    await cell(page, 0, 9).click(); // also leave one pressed tool button and one marked state on screen
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
