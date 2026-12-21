import { expect, test } from "@playwright/test";

test("@board investigators can trace, move, filter, and inspect collected exhibits", async ({ page }) => {
  await page.addInitScript(() => {
    const key = "moriarty-investigation";
    if (localStorage.getItem(key)) return;
    const progress = (evidence: string[]) => ({ evidence, solved: {}, attempted: {}, hints: {} });
    localStorage.setItem(key, JSON.stringify({
      version: 1,
      state: {
        cases: {
          "missing-ledger": progress(["receipt", "stub"]),
          "locked-study": progress(["latch-log"]),
        },
        pins: { "missing-ledger/receipt": { x: 22, y: 27 } },
      },
    }));
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Case Board" }).click();
  const canvas = page.getByRole("group", { name: "Evidence canvas" });
  const index = page.getByRole("complementary", { name: "Exhibit index" });
  const receipt = canvas.getByRole("button", { name: "Fenwick’s receipt" });
  await expect(page.getByText(/3 exhibits.*1 connection/)).toBeVisible();
  await expect(receipt).toHaveCSS("left", /.+px/);
  await receipt.hover();
  await expect(canvas.locator(".thread-signal")).toHaveCount(1);

  const original = await receipt.evaluate((pin) => pin.style.left);
  expect(original).toBe("22%");
  await receipt.press("ArrowRight");
  await expect(receipt).toHaveAttribute("style", /left: 25%/);

  const bounds = await receipt.boundingBox();
  if (!bounds) throw new Error("The evidence pin must be visible to drag.");
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y + 85, { steps: 6 });
  await page.mouse.up();
  const dragged = await receipt.evaluate((pin) => pin.style.left);
  expect(parseFloat(dragged)).toBeGreaterThan(25);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect.poll(() => receipt.evaluate((pin) => pin.style.left)).toBe(dragged);

  await index.getByRole("button", { name: "Fenwick’s receipt" }).click();
  const dossier = page.getByRole("dialog");
  await expect(dossier.getByRole("heading", { name: "Linked exhibits" })).toBeVisible();
  await expect(dossier.getByText("Dispatch stub", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(index.getByRole("button", { name: "Fenwick’s receipt" })).toBeFocused();

  await page.getByLabel("Case", { exact: true }).selectOption("locked-study");
  await expect(canvas.getByRole("button", { name: "Latch log" })).toBeVisible();
  await expect(receipt).toHaveCount(0);
  await expect(page.getByText(/1 exhibit.*0 connections/)).toBeVisible();
});
