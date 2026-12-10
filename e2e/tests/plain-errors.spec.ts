import { test, expect, type Page } from "@playwright/test";

// These run against the page alone: the relay and state routes are faked, so
// no chain is needed. They check that people read plain words, never raw bodies.
const RAW = /Failed to fetch|<html|503|TypeError|relay said|urim:/;

async function fakeChain(page: Page, firstRelay: (n: number) => "ok" | "503" | "drop") {
  let n = 0;
  await page.route("**/api/state/*", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await page.route("**/api/relay", async (r) => {
    const how = firstRelay(n++);
    if (how === "drop") return r.abort("failed");
    if (how === "503") return r.fulfill({ status: 503, contentType: "text/html", body: "<html><body>503 Service Unavailable</body></html>" });
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ hash: "ab", result: "(7 int64)" }) });
  });
}

async function fillAndCreate(page: Page) {
  await page.goto("/");
  await page.getByLabel("Group name").fill("Plain Test");
  await page.getByLabel("Your name").fill("Ada");
  await page.getByRole("button", { name: /Create draw/ }).click();
}

test("a relay 503 shows a plain message, then a retry works", async ({ page }) => {
  await fakeChain(page, (n) => (n === 0 ? "503" : "ok"));
  await fillAndCreate(page);
  const alert = page.getByRole("alert").filter({ hasText: /./ });
  await expect(alert).toContainText(/busy/);
  await expect(alert).toContainText(/try again/i);
  await expect(alert).not.toContainText(RAW);
  await page.getByRole("button", { name: /Create draw/ }).click();
  await page.waitForURL(/\/d\/7$/);
});

test("losing the network shows a plain message, then a retry works", async ({ page }) => {
  await fakeChain(page, (n) => (n === 0 ? "drop" : "ok"));
  await fillAndCreate(page);
  const alert = page.getByRole("alert").filter({ hasText: /./ });
  await expect(alert).toContainText(/No connection/);
  await expect(alert).toContainText(/try again/i);
  await expect(alert).not.toContainText(RAW);
  await page.getByRole("button", { name: /Create draw/ }).click();
  await page.waitForURL(/\/d\/7$/);
});
