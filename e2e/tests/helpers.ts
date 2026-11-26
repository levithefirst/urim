import { Browser, BrowserContext, Page, expect } from "@playwright/test";

export const NAMES = ["Ada", "Bea", "Cai", "Dov", "Eli", "Fay"];

export interface Friend {
  name: string;
  ctx: BrowserContext;
  page: Page;
  bodies: string[]; // every response body this phone received
}

export async function friends(browser: Browser, names = NAMES, init?: (name: string) => string | undefined): Promise<Friend[]> {
  const out: Friend[] = [];
  for (const name of names) {
    const ctx = await browser.newContext(
      process.env.E2E_VIDEO ? { recordVideo: { dir: `recordings/${name}`, size: { width: 412, height: 915 } } } : {},
    );
    const script = init?.(name);
    if (script) await ctx.addInitScript(script);
    const page = await ctx.newPage();
    const f: Friend = { name, ctx, page, bodies: [] };
    page.on("response", async (r) => {
      const type = r.headers()["content-type"] ?? "";
      if (/json|html|text/.test(type)) f.bodies.push(await r.text().catch(() => ""));
    });
    out.push(f);
  }
  return out;
}

// The organiser creates a draw; everyone else opens the link and joins.
export async function createAndJoin(fs: Friend[], title = "Office Crew"): Promise<number> {
  const [org, ...rest] = fs;
  await org.page.goto("/");
  await org.page.getByLabel("Group name").fill(title);
  await org.page.getByLabel("Budget").fill("£20");
  await org.page.getByLabel("Exchange date").fill("18 Dec");
  await org.page.getByLabel("Your name").fill(org.name);
  await org.page.getByRole("button", { name: /Create draw/ }).click();
  await org.page.waitForURL(/\/d\/\d+$/);
  const id = Number(org.page.url().match(/\/d\/(\d+)/)![1]);
  for (const f of rest) {
    await f.page.goto(`/d/${id}?join=1`);
    await f.page.getByLabel("Your name").fill(f.name);
    await f.page.getByRole("button", { name: "Join", exact: true }).click();
    await expect(f.page.getByText(`Waiting for ${org.name} to draw names`)).toBeVisible();
  }
  await expect(org.page.getByRole("list", { name: "People in this draw" }).getByRole("listitem")).toHaveCount(fs.length);
  return id;
}

export async function receivers(fs: Friend[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const f of fs) {
    const el = f.page.getByTestId("receiver");
    await expect(el).toBeVisible({ timeout: 180_000 });
    out[f.name] = (await el.textContent())!.trim();
  }
  return out;
}

export async function closeAll(fs: Friend[]) {
  for (const f of fs) await f.ctx.close();
}
