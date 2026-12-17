// Six browser contexts are six friends' phones. No wallet anywhere.
import { test, expect } from "@playwright/test";
import { NAMES, closeAll, createAndJoin, friends, receivers } from "./helpers";

test("six friends draw names: one circle, nobody gets themselves, nothing leaks", async ({ browser }) => {
  const fs = await friends(browser);
  const id = await createAndJoin(fs);
  const t0 = Date.now();
  await fs[0].page.getByRole("button", { name: "Draw names" }).click();

  const gives = await receivers(fs);
  console.log(`draw ${id} revealed in ${((Date.now() - t0) / 1000).toFixed(1)}s`, gives);

  // Each person gets exactly one receiver, nobody gets themselves, each name is received once.
  expect(Object.keys(gives).sort()).toEqual([...NAMES].sort());
  expect(new Set(Object.values(gives)).size).toBe(NAMES.length);
  for (const [g, r] of Object.entries(gives)) {
    expect(NAMES).toContain(r);
    expect(r).not.toBe(g);
  }
  // It is one single circle.
  let at = NAMES[0];
  for (let i = 0; i < NAMES.length; i++) at = gives[at];
  expect(at).toBe(NAMES[0]);
  const seen = new Set<string>();
  at = NAMES[0];
  do {
    seen.add(at);
    at = gives[at];
  } while (at !== NAMES[0]);
  expect(seen.size).toBe(NAMES.length);

  // Every phone shows the checks, and the draw completes.
  for (const f of fs) await expect(f.page.getByTestId("checks")).toContainText("nobody tampered");
  await expect(fs[0].page.getByText("Every phone has opened its slip")).toBeVisible();

  // No page or network response anywhere contains a pairing. A phone only
  // ever shows its own receiver; no response body names who gives to whom.
  for (const f of fs) {
    await expect(f.page.getByTestId("receiver")).toHaveCount(1);
    await expect(f.page.getByTestId("receiver")).toHaveText(gives[f.name]);
    for (const body of f.bodies) {
      // "buying for" on its own is fine: the homepage illustration shows a
      // hidden slip labelled "You're buying for" with no name. A leak would put
      // a participant's name right after it, in the page or in its RSC payload.
      for (const m of body.matchAll(/buying for/gi)) {
        const after = body.slice(m.index + m[0].length, m.index + m[0].length + 400);
        for (const n of NAMES) expect(after, "buying for followed by " + n).not.toMatch(new RegExp("\\b" + n + "\\b"));
      }
      for (const [g, r] of Object.entries(gives)) expect(body).not.toMatch(new RegExp(`\\b${g}\\W{1,8}${r}\\b`));
    }
  }
  // The public gnoweb page shows fingerprints and ticks, never a pairing.
  const gnoweb = await (await fs[0].page.request.get(`http://127.0.0.1:8888/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim:${id}`)).text();
  expect(gnoweb).toContain("Slots in the circle");
  for (const [g, r] of Object.entries(gives)) expect(gnoweb).not.toMatch(new RegExp(`\\b${g}\\W{1,8}${r}\\b`));

  // Hide, then show again.
  await fs[1].page.getByRole("button", { name: "Hide" }).click();
  await expect(fs[1].page.getByText("Your slip is folded away.")).toBeVisible();
  await fs[1].page.getByRole("button", { name: "Show my slip" }).click();
  await expect(fs[1].page.getByTestId("receiver")).toHaveText(gives[fs[1].name]);
  await closeAll(fs);
});
