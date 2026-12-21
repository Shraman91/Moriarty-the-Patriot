import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { caseSchema, type PlayableCase, type Puzzle } from "../src/engine/schema";
import { practiceSchema } from "../src/engine/practice";
import { campaignSolutions } from "./campaign-solutions";

function loadCase(id: string): PlayableCase {
  const file = caseSchema.parse(JSON.parse(readFileSync(join("content", "cases", `${id}.json`), "utf8")));
  if (file.status !== "playable") throw new Error(`${id} must be playable`);
  return file;
}

async function open(page: Page, title: string) {
  await page.getByRole("button", { name: title, exact: true }).click();
  return page.getByRole("dialog");
}

async function close(dossier: Locator) {
  await dossier.getByRole("button", { name: "Close dossier" }).click();
  await expect(dossier).toBeHidden();
}

async function submitPuzzle(dossier: Locator, puzzle: Puzzle, solutions: Record<string, string>) {
  switch (puzzle.type) {
    case "interrogation": {
      const reply = puzzle.choices.find(({ id }) => id === puzzle.answer)!;
      await dossier.getByRole("button", { name: reply.text, exact: true }).click();
      break;
    }
    case "trace":
      await dossier.getByLabel("Predicted output").fill(puzzle.answer);
      await dossier.getByRole("button", { name: "Check the output" }).click();
      break;
    case "fill":
      for (const id of puzzle.answer) {
        const token = puzzle.tokens.find((item) => item.id === id)!;
        await dossier.getByRole("button", { name: token.text, exact: true }).click();
      }
      await dossier.getByRole("button", { name: "Submit the letter" }).click();
      break;
    case "parsons": {
      const order = puzzle.lines.map(({ id }) => id);
      for (const [position, id] of puzzle.answer.entries()) {
        const from = order.indexOf(id);
        for (let line = from; line > position; line--) {
          await dossier.getByRole("button", { name: `Move line ${line + 1} up` }).click();
        }
        order.splice(from, 1);
        order.splice(position, 0, id);
      }
      await dossier.getByRole("button", { name: "Check the order" }).click();
      break;
    }
    case "deduction":
      for (const row of puzzle.rows) {
        const column = puzzle.columns.find(({ id }) => id === puzzle.answer[row.id])!;
        await dossier.getByRole("radio", { name: `${row.text}, ${column.text}`, exact: true }).check();
      }
      await dossier.getByRole("button", { name: "Submit your deduction" }).click();
      break;
    default: {
      const source = solutions[puzzle.id];
      expect(source, `Python solution for ${puzzle.id}`).toBeTruthy();
      await dossier.getByLabel("Plain text editor").check();
      await dossier.getByRole("textbox", { name: "Your code" }).fill(source);
      await dossier.getByRole("button", { name: "Run tests" }).click();
      const report = dossier.getByRole("region", { name: "Lab report" });
      await expect(report, `Lab report for ${puzzle.id}`).toBeVisible({ timeout: 70_000 });
      await expect(report.getByText(/^Passed ·/), `Passing tests for ${puzzle.id}`).toHaveCount(puzzle.tests.length);
      break;
    }
  }
  await expect(dossier.getByText(puzzle.success, { exact: true })).toBeVisible();
}

async function verifyEnding(page: Page, dossier: Locator, accusationLabel: string, ending: NonNullable<PlayableCase["endings"]>[number]) {
  await dossier.getByRole("button", { name: ending.title, exact: true }).click();
  await expect(dossier.getByRole("region", { name: "Case outcome" }).getByText(ending.outcome)).toBeVisible();
  await page.reload();
  const saved = await open(page, accusationLabel);
  await expect(saved.getByRole("region", { name: "Case outcome" }).getByText(ending.outcome)).toBeVisible();
  await expect(saved.getByRole("region", { name: "Choose an ending" })).toBeHidden();
  await close(saved);
}

const files = Object.keys(campaignSolutions).map(loadCase);
const practice = practiceSchema.parse(JSON.parse(readFileSync(join("content", "practice.json"), "utf8")));

test("@campaign-mobile the Tower Hill room and its dossiers fit a phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/play/moriartys-loop/rooftop-approach");
  const briefing = page.getByRole("dialog", { name: "The docket before dawn" });
  await expect(briefing).toBeVisible();

  const horizontalOverflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await expect.poll(horizontalOverflow).toBe(0);
  await briefing.getByRole("button", { name: "Begin examining the room" }).click();
  const dossier = await open(page, "Lookout map");
  await expect(dossier.getByRole("radio", { name: "Vale, Bridge" })).toBeVisible();
  await expect.poll(horizontalOverflow).toBe(0);
});

for (const [index, file] of files.entries()) {
  test(`@campaign closes ${file.title} from a fresh save`, async ({ page, browser }) => {
    test.setTimeout(540_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const solutions = campaignSolutions[file.id];
    await page.goto("/cases");
    await page.getByRole("link", { name: new RegExp(file.title) }).click();
    const briefing = page.getByRole("dialog", { name: file.briefing.title });
    await expect(briefing.getByText(file.briefing.passages[0])).toBeVisible();
    await briefing.getByRole("button", { name: "Begin examining the room" }).click();

    for (const [roomIndex, room] of file.rooms.entries()) {
      await expect(page.getByRole("heading", { name: room.title, exact: true })).toBeVisible();
      const labelFor = (puzzleId: string) => room.hotspots.find(({ puzzle }) => puzzle === puzzleId)!.label;
      const getPuzzle = (id: string) => room.puzzles.find((puzzle) => puzzle.id === id)!;
      const ordinary = room.puzzles.filter(({ id }) => ![room.lock, room.callingCard.puzzle, room.blackboard, file.accusation].includes(id));
      const locked = await open(page, labelFor(room.lock));
      await expect(locked.getByText(/missing evidence|earlier clues/)).toBeVisible();
      await close(locked);

      for (const puzzle of [...ordinary, ...(room.blackboard ? [getPuzzle(room.blackboard)] : []), getPuzzle(room.lock)]) {
        const dossier = await open(page, labelFor(puzzle.id));
        if (puzzle.id === "repair-the-template") {
          await dossier.getByRole("button", { name: "Run tests" }).click();
          const report = dossier.getByRole("region", { name: "Lab report" });
          await expect(report.getByText(/A name appeared before it was defined/)).toBeVisible({ timeout: 70_000 });
        }
        await submitPuzzle(dossier, puzzle, solutions);
        await close(dossier);
      }

      const card = await open(page, room.callingCard.title);
      await submitPuzzle(card, getPuzzle(room.callingCard.puzzle), solutions);
      await expect(card.getByRole("blockquote")).toContainText(room.callingCard.message);
      await close(card);

      if (roomIndex < file.rooms.length - 1) {
        await page.getByRole("link", { name: "Next room" }).click();
      } else {
        const accusationLabel = labelFor(file.accusation);
        const accusation = await open(page, accusationLabel);
        await submitPuzzle(accusation, getPuzzle(file.accusation), solutions);
        await expect(accusation.getByText(file.summary, { exact: true })).toBeVisible();
        if (file.endings) {
          const [first, ...alternates] = file.endings;
          const url = page.url();
          const checkpoint = await page.context().storageState();
          await verifyEnding(page, accusation, accusationLabel, first);
          for (const alternate of alternates) {
            const context = await browser.newContext({ storageState: checkpoint, reducedMotion: "reduce" });
            try {
              const other = await context.newPage();
              await other.goto(url);
              await verifyEnding(other, await open(other, accusationLabel), accusationLabel, alternate);
            } finally {
              await context.close();
            }
          }
        } else {
          await close(accusation);
        }
      }
    }

    const next = files[index + 1];
    if (next) {
      await expect(page.getByRole("link", { name: `Next case · ${next.title}` })).toHaveAttribute("href", `/play/${next.id}/${next.rooms[0].id}`);
    }
    await page.goto("/progress");
    await expect(page.getByRole("heading", { name: "Moriarty’s calling cards" })).toBeVisible();
    for (const { callingCard } of file.rooms) {
      await expect(page.getByText(callingCard.message, { exact: true })).toBeVisible();
    }
    const coldCase = practice.cold.find(({ caseId }) => caseId === file.id);
    if (coldCase) await expect(page.getByRole("button", { name: coldCase.puzzle.title, exact: true })).toBeVisible();
  });
}
