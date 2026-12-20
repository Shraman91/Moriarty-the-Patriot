import type { CodingPuzzle, Language } from "../engine/schema";

export type Execution = {
  language: Language;
  source: string;
  target: CodingPuzzle["target"];
  inputs: { args: unknown[]; stdin: string[] }[];
};

export type Sample = {
  stdout: string;
  stderr: string;
  value?: unknown;
  error?: string;
};

export type ExecutionResult =
  | { status: "complete"; samples: Sample[] }
  | { status: "timeout" }
  | { status: "unavailable"; details?: string };

export type Executor = (execution: Execution, signal?: AbortSignal, onStart?: () => void) => Promise<ExecutionResult>;
