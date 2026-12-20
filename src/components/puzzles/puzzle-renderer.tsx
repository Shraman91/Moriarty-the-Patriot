"use client";

import { CodeChallenge } from "./code-challenge";
import { Deduction, FillCode, Interrogation, Parsons, Trace } from "./paper-challenges";
import type { Puzzle } from "@/engine/schema";
import type { PaperAnswer } from "@/engine/answers";

export function PuzzleRenderer({ caseId, puzzle, submit }: {
  caseId: string;
  puzzle: Puzzle;
  submit: (answer: PaperAnswer | boolean) => void;
}) {
  switch (puzzle.type) {
    case "interrogation": return <Interrogation puzzle={puzzle} submit={submit} />;
    case "fill": return <FillCode puzzle={puzzle} submit={submit} />;
    case "parsons": return <Parsons puzzle={puzzle} submit={submit} />;
    case "trace": return <Trace puzzle={puzzle} submit={submit} />;
    case "deduction": return <Deduction puzzle={puzzle} submit={submit} />;
    case "write":
    case "debug":
    case "cipher": return <CodeChallenge caseId={caseId} puzzle={puzzle} submit={submit} />;
  }
}
