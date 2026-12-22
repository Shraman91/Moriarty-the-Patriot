import { expect, test } from "@playwright/test";

test("@title the title screen keeps its controls within a narrow phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.load("650 16px Manrope"));

  await expect(page.getByRole("heading", { name: "Moriarty the Patriot" })).toBeVisible();
  const settings = page.getByRole("link", { name: "Settings", exact: true });
  const sound = page.getByRole("button", { name: "Sound off", exact: true });
  await expect(settings).toBeVisible();
  await expect(sound).toBeVisible();
  await expect(page.getByRole("link", { name: "New Investigation", exact: true })).toBeVisible();
  await expect.poll(async () => {
    const controls = await Promise.all([settings.boundingBox(), sound.boundingBox()]);
    return controls.every((box) => box && box.x >= 0 && box.x + box.width <= 320);
  }).toBe(true);
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )).toBe(0);
});
