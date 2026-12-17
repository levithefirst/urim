import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function finishedDraw(page: Page): Promise<number> {
  for (let id = 1; id <= 60; id++) {
    const r = await page.request.get(`/api/state/${id}`);
    if (r.status() === 404) break;
    const st = await r.json();
    if (st.phase === "Revealed" && st.completed) return id;
  }
  throw new Error("no finished draw on this chain");
}

// Making the demo draw also guarantees a finished draw on a fresh chain.
let file = "";
let demo: { seat: { name: string; slot: { sk: string } } };

test.beforeAll(() => {
  const dir = mkdtempSync(join(tmpdir(), "urim-demo-"));
  file = join(dir, "judge-demo.json");
  execFileSync("bash", ["../scripts/demo-draw"], { env: { ...process.env, DEMO_OUT: file }, stdio: "pipe", timeout: 150_000 });
  demo = JSON.parse(readFileSync(file, "utf8"));
});

test("without a demo file /judges falls back and does not promise a name", async ({ page }) => {
  await page.route("**/demo/judge-demo.json", (r) => r.fulfill({ status: 404, contentType: "text/html", body: "not found" }));
  await page.goto(`/judges?draw=${await finishedDraw(page)}`);
  await expect(page.getByTestId("judges-result")).toBeVisible();
  await expect(page.getByRole("heading", { name: /one seat's slip stays hidden here/i })).toBeVisible();
  await expect(page.getByTestId("judges-seat-name")).toHaveText("▇▇▇▇▇");
  await page.waitForTimeout(1500);
  await expect(page.getByTestId("demo-receiver")).toHaveCount(0);
  await expect(page.getByText("What one seat saw")).toHaveCount(0);
});

test.describe("with a demo file made by scripts/demo-draw", () => {
  test("the demo seat shows a real name, clearly labelled, on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("**/demo/judge-demo.json", (r) => r.fulfill({ status: 200, contentType: "application/json", body: readFileSync(file, "utf8") }));
    await page.goto(`/judges?draw=${await finishedDraw(page)}`);
    const name = page.getByTestId("demo-receiver");
    await expect(name).toBeVisible({ timeout: 10_000 });
    const got = (await name.textContent())!.trim();
    expect(["Mia", "Noa", "Oli", "Pia", "Quinn", "Remi"]).toContain(got);
    expect(got).not.toBe(demo.seat.name);
    await expect(page.getByTestId("demo-label")).toContainText("This key is published on purpose for this test draw only, so you can see what a phone sees.");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

  test("a demo file whose key does not open the slip falls back", async ({ page }) => {
    const bad = JSON.parse(readFileSync(file, "utf8"));
    bad.seat.slot.sk = "00".repeat(64);
    await page.route("**/demo/judge-demo.json", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(bad) }));
    await page.goto(`/judges?draw=${await finishedDraw(page)}`);
    await expect(page.getByTestId("judges-result")).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(page.getByTestId("demo-receiver")).toHaveCount(0);
  });
});
