import type { Progress } from "./room";

export const insightCosts = [1, 2, 3] as const;
export const startingInsight = 6;

const ranks = [
  { name: "Constable", xp: 0 },
  { name: "Sergeant", xp: 180 },
  { name: "Inspector", xp: 450 },
  { name: "Chief Inspector", xp: 900 },
  { name: "Consulting Detective", xp: 1500 },
] as const;

export function rankFor(xp: number) {
  const index = ranks.findLastIndex((rank) => rank.xp <= Math.max(0, xp));
  return { current: ranks[index], next: ranks[index + 1] };
}

export function scoreFor(layer: number, mistakes: number, hints: number) {
  return Math.max(10, layer * 15 - Math.min(mistakes, 3) * 2 - hints * 3);
}

export function masteryFor(progress: Progress, puzzleIds: string[]) {
  const solved = puzzleIds.filter((id) => Object.hasOwn(progress.solved, id));
  if (!solved.length) return "unseen";
  return solved.some((id) => (progress.hints[id] ?? 0) > 0 || (progress.attempted[id] ?? 0) > 1)
    ? "review"
    : "steady";
}
