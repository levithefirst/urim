import { test, expect, type Page } from "@playwright/test";

// The judge path: no login, nothing to set up. Runs against whatever chain the
// app points at, so it finds a finished draw instead of assuming draw #1.
async function finishedDraw(page: Page): Promise<number> {
  for (let id = 1; id <= 40; id++) {
    const r = await page.request.get(`/api/state/${id}`);
    if (r.status() === 404) break;
    const st = await r.json();
    if (st.phase === "Revealed" && st.completed) return id;
  }
  throw new Error("no finished draw on this chain; run draw.spec first");
}

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [label, viewport] of [
  ["phone 390px", { width: 390, height: 844 }],
  ["desktop", { width: 1280, height: 800 }],
] as const) {
  test.describe(label, () => {
    test.use({ viewport });

    test("/judges shows a labelled replay result in under 10 seconds, with no pairing", async ({ page }) => {
      const id = await finishedDraw(page);
      const t0 = Date.now();
      await page.goto(`/judges?draw=${id}`);
      await expect(page.getByTestId("judges-result")).toContainText(/finished: \d+ people, \d+ slips opened/, { timeout: 10_000 });
      expect(Date.now() - t0).toBeLessThan(10_000);
      await expect(page.getByText("Replay", { exact: true })).toBeVisible();
      await expect(page.getByText("not a live draw")).toBeVisible();
      await expect(page.getByTestId("judges-checks").getByRole("listitem")).toHaveCount(3);
      await expect(page.getByTestId("judges-seat-name")).toHaveText("▇▇▇▇▇");
      // No pairing anywhere: only a hidden slip, never "buying for <name>" or "gives to".
      const body = await page.locator("body").innerText();
      expect(body).not.toMatch(/buying for\s+(Ada|Bea|Cai|Dov|Eli|Fay)\b/i);
      expect(body).not.toMatch(/\b(Ada|Bea|Cai|Dov|Eli|Fay) (gives to|→)|→/);
      expect(await sideways(page)).toBe(0);
      // The replay button walks the phases.
      await page.getByRole("button", { name: /Replay the phases/ }).click();
      await expect(page.locator('[data-state="done"]')).toHaveCount(8, { timeout: 10_000 });
    });

    test("/judges?view=rig tells the cheat story with gnoweb links", async ({ page }) => {
      await page.goto("/judges?view=rig");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("We made a phone cheat. The draw was called off.");
      await expect(page.getByRole("list", { name: "Cheat attempt story" }).getByRole("listitem")).toHaveCount(4);
      const links = await page.locator('a[href*="/urim"]').evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).href));
      expect(links.length).toBeGreaterThanOrEqual(4);
      expect(await sideways(page)).toBe(0);
    });

    test("/compare shows the same six names in two columns", async ({ page }) => {
      await page.goto("/compare");
      await expect(page.getByTestId("compare-public").getByRole("listitem")).toHaveCount(6);
      await expect(page.getByTestId("compare-urim").getByRole("listitem")).toHaveCount(6);
      await expect(page.getByText("not cryptographically secret")).toBeVisible();
      await expect(page.getByRole("link", { name: "Read it" })).toHaveAttribute("href", /yule-circle/);
      expect(await sideways(page)).toBe(0);
    });
  });
}

test("the homepage hero links to /judges", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Judges: see a finished draw/ }).click();
  await expect(page).toHaveURL(/\/judges$/);
});

test("a logged-out visitor to a finished draw can see how it played out", async ({ page }) => {
  const id = await finishedDraw(page);
  await page.goto(`/d/${id}`);
  await page.getByRole("link", { name: "See how this draw played out" }).click();
  await expect(page).toHaveURL(new RegExp(`/judges\\?draw=${id}$`));
  await expect(page.getByTestId("judges-result")).toContainText(/finished/);
});
