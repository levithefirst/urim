import { test, expect, type Page } from "@playwright/test";

// The relay is faked and slow, so the second tap lands while the first is in flight.
async function fake(page: Page) {
  const fns: string[] = [];
  await page.route("**/api/state/*", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await page.route("**/api/relay", async (r) => {
    fns.push(JSON.parse(r.request().postData() ?? "{}").fn);
    await new Promise((res) => setTimeout(res, 800));
    await r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ hash: "ab", result: "(7 int64)" }) });
  });
  await page.goto("/");
  await page.getByLabel("Group name").fill("Double Tap");
  await page.getByLabel("Your name").fill("Ada");
  return fns;
}

test("a double click on Create sends one Create call, so one draw", async ({ page }) => {
  const fns = await fake(page);
  await page.getByRole("button", { name: /Create draw/ }).dblclick();
  await page.waitForURL(/\/d\/7$/);
  expect(fns.filter((f) => f === "Create")).toHaveLength(1);
  expect(fns.filter((f) => f === "Join")).toHaveLength(1);
});

// Two submits in the same tick (a fast double tap, or Enter held down) both see
// the button as enabled. Only a guard that is not React state stops the second.
test("two submits in the same tick still send one Create call", async ({ page }) => {
  const fns = await fake(page);
  await page.locator("form").evaluate((f) => {
    (f as HTMLFormElement).requestSubmit();
    (f as HTMLFormElement).requestSubmit();
  });
  await page.waitForURL(/\/d\/7$/);
  expect(fns.filter((f) => f === "Create")).toHaveLength(1);
});
