import { expect, test, type Locator, type Page } from "@playwright/test";

function open(page: Page, label: string) {
  return page.getByRole("button", { name: label, exact: true }).click();
}

async function close(dossier: Locator) {
  await dossier.getByRole("button", { name: "Close dossier" }).click();
  await expect(dossier).toBeHidden();
}

async function runTests(dossier: Locator, source: string) {
  await dossier.getByLabel("Plain text editor").check();
  await dossier.getByRole("textbox", { name: "Your code" }).fill(source);
  await dossier.getByRole("button", { name: "Run tests" }).click();
  const report = dossier.getByRole("region", { name: "Lab report" });
  await expect(report).toBeVisible({ timeout: 70_000 });
  await expect(report.getByText(/^Passed · Sealed test/).first()).toBeVisible({ timeout: 1000 });
  await expect(report.getByText(/^Needs work/)).toHaveCount(0);
}

async function readCard(page: Page, label: string) {
  await open(page, label);
  const dossier = page.getByRole("dialog");
  await runTests(dossier, 'def decode(first, second):\n    return second + " " + first');
  await expect(dossier.getByText("— Professor Moriarty", { exact: true })).toBeVisible();
  await close(dossier);
}

test("@paper the first clues respect their locks and survive a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "New Investigation" }).click();
  const dossier = page.getByRole("dialog");
  await dossier.getByRole("button", { name: "Begin examining the room" }).click();

  await open(page, "Torn register");
  await expect(dossier.getByText(/missing evidence|earlier clues/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Torn register", exact: true })).toBeFocused();

  await open(page, "Night clerk’s desk");
  await dossier.getByRole("button", { name: "It displays the word locked." }).click();
  await close(dossier);
  await page.reload();
  const inventory = page.getByRole("region", { name: "Evidence inventory" });
  await expect(inventory.getByRole("button", { name: "Fenwick’s receipt" })).toBeVisible();

  await open(page, "Torn register");
  const token = dossier.getByRole("button", { name: "ticket", exact: true });
  await token.click();
  await token.click();
  await dossier.getByRole("button", { name: "Submit the letter" }).click();
  await close(dossier);
  await expect(inventory.getByRole("button", { name: "Dispatch stub" })).toBeVisible();
});

test("@python a new investigator solves The Missing Ledger", async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto("/");
  await page.getByRole("link", { name: "New Investigation" }).click();
  const dossier = page.getByRole("dialog");
  await dossier.getByRole("button", { name: "Run example" }).first().click();
  const step = dossier.getByText("A17", { exact: true });
  const unavailable = dossier.getByText(/The workshop could not load Python/);
  await expect(step.or(unavailable)).toBeVisible({ timeout: 70_000 });
  await expect(step, "The briefing should run its Python example").toBeVisible({ timeout: 500 });
  await dossier.getByRole("button", { name: "Begin examining the room" }).click();

  await open(page, "Night clerk’s desk");
  await dossier.getByRole("button", { name: "It opens the drawer." }).click();
  await expect(dossier.getByText(/Moving the drawer would need another instruction/)).toBeVisible();
  await dossier.getByRole("button", { name: "It displays the word locked." }).click();
  await close(dossier);

  await open(page, "Torn register");
  const token = dossier.getByRole("button", { name: "ticket", exact: true });
  await token.click();
  await token.click();
  await dossier.getByRole("button", { name: "Submit the letter" }).click();
  await close(dossier);

  await open(page, "Dispatch hatch");
  await runTests(dossier, 'mark = input()\nprint("open", mark)');
  await close(dossier);
  await readCard(page, "A card in the hatch");
  await page.getByRole("link", { name: "Next room" }).click();
  await expect(page).toHaveURL(/\/play\/missing-ledger\/dispatch-office$/);

  await page.reload();
  await expect(page.getByRole("heading", { name: "The Dispatch Office" })).toBeVisible();
  await open(page, "Telegraph forms");
  await dossier.getByRole("button", { name: "12", exact: true }).click();
  await close(dossier);

  await open(page, "Stamp calculator");
  await runTests(dossier, "stamps = int(input())\nprint(stamps + 2)");
  await close(dossier);

  await open(page, "Telegraph interlock");
  await dossier.getByLabel("Predicted output").fill("A170\n7");
  await dossier.getByRole("button", { name: "Check the output" }).click();
  await close(dossier);
  await readCard(page, "A card under the wire");
  await page.getByRole("link", { name: "Next room" }).click();

  await open(page, "Pass roster");
  for (const name of ["Ada Fenwick, Brass", "Owen Pike, Black", "Inspector Vale, Ivory"]) {
    await dossier.getByRole("radio", { name, exact: true }).check();
  }
  await dossier.getByRole("button", { name: "Submit your deduction" }).click();
  await close(dossier);

  await open(page, "Dispatch ribbon");
  for (const line of [3, 2, 3]) {
    await dossier.getByRole("button", { name: `Move line ${line} up` }).click();
  }
  await dossier.getByRole("button", { name: "Check the order" }).click();
  await close(dossier);

  await open(page, "Ledger strongbox");
  await runTests(dossier, "parcel = input()\nstamps = int(input())\nprint(parcel, stamps + 2)");
  await close(dossier);
  await readCard(page, "A card in the ledger");

  await open(page, "Present your accusation");
  await dossier.getByRole("button", { name: /Fenwick used her pass and recorded the ledger/ }).click();
  await expect(dossier.getByText(/^Case closed/)).toBeVisible();
  await close(dossier);

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/play/missing-ledger/strongroom");
});
