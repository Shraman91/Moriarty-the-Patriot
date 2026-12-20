import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { caseSchema, type Case } from "../src/engine/schema.ts";
import { validateCases } from "../src/engine/validate.ts";
import { practiceSchema } from "../src/engine/practice.ts";

async function main() {
  const folder = resolve("content/cases");
  const names = (await readdir(folder)).filter((name) => name.endsWith(".json")).sort();
  const files: Case[] = [];
  const issues: string[] = [];

  for (const name of names) {
    try {
      const data: unknown = JSON.parse(await readFile(resolve(folder, name), "utf8"));
      const result = caseSchema.safeParse(data);
      if (result.success) {
        files.push(result.data);
        if (name !== `${result.data.id}.json`) issues.push(`${name}: filename must match the case ID`);
      } else {
        issues.push(...result.error.issues.map(({ path, message }) => `${name} ${path.join(".")}: ${message}`));
      }
    } catch (error) {
      issues.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  issues.push(...validateCases(files));
  const practice = practiceSchema.safeParse(JSON.parse(await readFile(resolve("content/practice.json"), "utf8")));
  if (!practice.success) {
    issues.push(...practice.error.issues.map(({ path, message }) => `practice.json ${path.join(".")}: ${message}`));
  } else {
    const questions = Object.values(practice.data).flat();
    const ids = new Set<string>();
    for (const { caseId, puzzle } of questions) {
      const file = files.find(({ id }) => id === caseId);
      if (!file?.curriculum.some(({ id }) => id === puzzle.concept)) issues.push(`practice.json: Unknown concept for "${puzzle.id}"`);
      if (ids.has(puzzle.id)) issues.push(`practice.json: Duplicate puzzle "${puzzle.id}"`);
      ids.add(puzzle.id);
    }
  }
  if (issues.length) {
    console.error(issues.join("\n"));
    process.exitCode = 1;
    return;
  }
  const playable = files.filter(({ status }) => status === "playable").length;
  console.log(`Validated ${files.length} case file(s), including ${playable} playable case(s).`);
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
