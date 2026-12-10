import { test, expect } from "@playwright/test";
import { closeAll, createAndJoin, friends } from "./helpers";

// Every phone here is set to cheat if it becomes a shuffler: it swaps a
// ticket for one that belongs to nobody. The victim's phone notices in
// Check and voids; every phone shows the calm "called off" state.
test("a shuffler drops a slip: the draw is voided for everyone, then restarted in one tap", async ({ browser }) => {
  const fs = await friends(browser, undefined, () => `localStorage.setItem("urim:tamper","swap")`);
  const id = await createAndJoin(fs, "Tamper Test");
  await fs[0].page.getByRole("button", { name: "Draw names" }).click();
  for (const f of fs) await expect(f.page.getByTestId("voided")).toBeVisible({ timeout: 180_000 });
  for (const f of fs) await expect(f.page.getByText("the hat was tampered with")).toBeVisible();
  // One plain heading, and no red error banner on the void screen.
  for (const f of fs) {
    await expect(f.page.getByRole("heading", { name: "Draw called off: cheat caught. Tap to restart." })).toBeVisible();
    await expect(f.page.locator("main [role=alert]")).toHaveCount(0); // the page's own alerts, not the Next.js route announcer
    await expect(f.page.getByText(/urim: bad signature/)).toHaveCount(0);
  }
  await expect(fs[0].page.getByTestId("receiver")).toHaveCount(0);

  // Honest phones from here on.
  for (const f of fs) await f.page.evaluate(() => localStorage.removeItem("urim:tamper"));
  await fs[0].page.getByRole("button", { name: "Start a fresh draw with the same people" }).click();
  await fs[0].page.waitForURL((u) => !u.pathname.endsWith(`/d/${id}`));
  for (const f of fs.slice(1)) {
    await f.page.getByRole("link", { name: "Join the fresh draw" }).click();
    await expect(f.page.getByText("Waiting for Ada to draw names")).toBeVisible();
  }
  await expect(fs[0].page.getByRole("list", { name: "People in this draw" }).getByRole("listitem")).toHaveCount(fs.length);
  await closeAll(fs);
});

test("a shuffler posts a short hat: the realm voids on the spot", async ({ browser }) => {
  const fs = await friends(browser, ["Ann", "Ben", "Cat"], () => `localStorage.setItem("urim:tamper","drop")`);
  await createAndJoin(fs, "Short Hat");
  await fs[0].page.getByRole("button", { name: "Draw names" }).click();
  for (const f of fs) await expect(f.page.getByTestId("voided")).toBeVisible({ timeout: 180_000 });
  await expect(fs[1].page.getByText(/slip count changed/)).toBeVisible();
  await closeAll(fs);
});

test("the relay rejects a replayed message, and so does the realm", async ({ browser }) => {
  const fs = await friends(browser, ["Ann", "Ben", "Cat"]);
  const calls: string[] = [];
  fs[1].page.on("request", (r) => {
    if (r.url().endsWith("/api/relay") && r.method() === "POST") calls.push(r.postData()!);
  });
  await createAndJoin(fs, "Replay Test");
  const join = calls.find((c) => JSON.parse(c).fn === "Join")!;
  expect(join).toBeTruthy();
  const res = await fs[1].page.request.post("/api/relay", { data: JSON.parse(join) });
  expect(res.status()).toBe(409);
  expect((await res.json()).error).toMatch(/replayed/);

  // A forged call (valid shape, signature by someone else's key) is refused before broadcast.
  const forged = JSON.parse(join);
  forged.args[forged.args.length - 1] = "00".repeat(64);
  const bad = await fs[1].page.request.post("/api/relay", { data: forged });
  expect(bad.status()).toBe(400);
  expect((await bad.json()).error).toBe("bad signature");

  // Anything that is not one of our realm's functions is refused.
  const other = await fs[1].page.request.post("/api/relay", { data: { fn: "Transfer", args: [], phase: "Join" } });
  expect(other.status()).toBe(400);
  await closeAll(fs);
});
