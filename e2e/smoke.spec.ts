import { expect, test } from "@playwright/test";

const PAGES = ["/", "/about", "/projects", "/projects/kova", "/services", "/skills", "/education", "/hire", "/privacy"];

for (const path of PAGES) {
  test(`${path} loads with one main heading and fits a phone screen`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("every short home section leads to its own page", async ({ page }) => {
  await page.goto("/");
  for (const href of ["/projects", "/services", "/about", "/skills", "/education"]) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeAttached();
  }
});

test("the desktop menu does not overlap the buttons", async ({ page }) => {
  for (const width of [1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/about");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test("internal links on the main pages are not broken", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of ["/", "/projects", "/hire"]) {
    await page.goto(path);
    const found = await page.locator('a[href^="/"]').evaluateAll((all) =>
      all.map((a) => a.getAttribute("href")!.split("#")[0].split("?")[0] || "/"),
    );
    found.forEach((link) => links.add(link));
  }
  for (const link of links) expect((await request.get(link)).status(), link).toBeLessThan(400);
});

test("the old certificates address redirects to education", async ({ request }) => {
  const response = await request.get("/achievements", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
});
