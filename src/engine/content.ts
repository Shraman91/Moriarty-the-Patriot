import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { caseSchema } from "./schema";

export const loadCaseFiles = cache(async () => {
  const folder = join(process.cwd(), "content", "cases");
  const names = (await readdir(folder)).filter((name) => name.endsWith(".json"));
  const files = await Promise.all(names.map(async (name) =>
    caseSchema.parse(JSON.parse(await readFile(join(folder, name), "utf8"))),
  ));
  return files.sort((first, second) => first.number - second.number);
});
