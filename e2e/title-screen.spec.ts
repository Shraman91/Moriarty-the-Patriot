import { expect, test } from "@playwright/test";

test("@title the title screen keeps its controls within a narrow phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.load("400 16px Geist"));

  await expect(page.getByRole("heading", { name: "Moriarty the Patriot" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Settings", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "New Investigation", exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )).toBe(0);
});
