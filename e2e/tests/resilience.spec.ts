import { test, expect } from "@playwright/test";
import { closeAll, createAndJoin, friends, receivers } from "./helpers";

const RAW = /Failed to fetch|<html|503|TypeError|relay said|urim:/;

// One phone loses its network and another gets relay 503s, both in the middle
// of a real draw. Each shows plain words, and the draw still finishes.
test("a dropped network and relay 503s mid-draw show plain messages, then the draw recovers", async ({ browser }) => {
  const fs = await friends(browser, ["Ann", "Ben", "Cat"]);
  await createAndJoin(fs, "Resilience Test");
  const [org, ben, cat] = fs;

  let fails = 0;
  await ben.page.route("**/api/relay", (r) =>
    fails++ < 2 ? r.fulfill({ status: 503, contentType: "text/html", body: "<html><body>503 Service Unavailable</body></html>" }) : r.continue(),
  );

  await org.page.getByRole("button", { name: "Draw names" }).click();
  await cat.ctx.setOffline(true);

  const alertOf = (f: (typeof fs)[number]) => f.page.locator("main [role=alert]");
  await expect(alertOf(ben)).toContainText(/busy/);
  await expect(alertOf(ben)).not.toContainText(RAW);
  await expect(alertOf(cat)).toContainText(/No connection/);
  await expect(alertOf(cat)).not.toContainText(RAW);

  await cat.ctx.setOffline(false);
  const gives = await receivers(fs);
  expect(new Set(Object.values(gives)).size).toBe(3);
  for (const f of fs) await expect(alertOf(f)).toHaveCount(0);
  await closeAll(fs);
});
