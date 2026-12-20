import { z } from "zod";
import { puzzleSchema } from "./schema.ts";

const challenge = z.strictObject({ caseId: z.string(), puzzle: puzzleSchema });
export const practiceSchema = z.strictObject({
  daily: z.array(challenge).min(1),
  cold: z.array(challenge),
  review: z.array(challenge),
});

const dayMs = 86_400_000;

export function dailySeed(date: Date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs);
}

export function reviewDelay(now: number, learnedAt: number, reviewedAt: number) {
  return now >= Math.max(learnedAt + 2 * dayMs, reviewedAt + 3 * dayMs);
}
