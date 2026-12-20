import type { CodingPuzzle } from "../engine/schema";
import { inspectorNote, timeoutNote, unavailableNote } from "./notes";
import { execute } from "./sandbox";
import type { Executor } from "./types";

type TestRow = {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  expected?: unknown;
  actual?: unknown;
  stdout?: string;
  error?: string;
  note?: string;
};

export type LabReport = {
  status: "complete" | "timeout" | "unavailable";
  passed: boolean;
  rows: TestRow[];
  note?: string;
};

function normalize(text: unknown) {
  return typeof text === "string" ? text.replaceAll("\r\n", "\n").replace(/\n$/, "") : text;
}

function equalJson(actual: unknown, expected: unknown): boolean {
  if (actual === expected) return true;
  if (Array.isArray(actual) && Array.isArray(expected)) {
    return actual.length === expected.length && actual.every((value, index) => equalJson(value, expected[index]));
  }
  if (actual && expected && typeof actual === "object" && typeof expected === "object" && !Array.isArray(actual) && !Array.isArray(expected)) {
    const right = expected as Record<string, unknown>;
    const entries = Object.entries(actual);
    return entries.length === Object.keys(right).length
      && entries.every(([key, value]) => Object.hasOwn(right, key) && equalJson(value, right[key]));
  }
  return false;
}

export async function testCode(puzzle: CodingPuzzle, source: string, runner: Executor = execute, signal?: AbortSignal): Promise<LabReport> {
  const { language, target, tests } = puzzle;
  const result = await runner({
    language, source, target,
    inputs: tests.map(({ args, stdin }) => ({ args, stdin })),
  }, signal);
  if (result.status !== "complete") {
    return { status: result.status, passed: false, rows: [], note: result.status === "timeout" ? timeoutNote : unavailableNote(language) };
  }

  let hiddenCount = 0;
  const rows = tests.map<TestRow>((test, index) => {
    const sample = result.samples[index];
    const actual = target.mode === "stdout" ? normalize(sample?.stdout) : sample?.value;
    const expected = target.mode === "stdout" ? normalize(test.expected) : test.expected;
    const passed = Boolean(sample && !sample.error && equalJson(actual, expected));
    if (test.hidden) return { id: test.id, label: `Sealed test ${++hiddenCount}`, hidden: true, passed };
    return {
      id: test.id,
      label: test.label,
      hidden: false,
      passed,
      expected,
      actual,
      stdout: sample?.stdout,
      error: sample?.error,
      note: sample?.error ? inspectorNote(sample.error) : undefined,
    };
  });
  return { status: "complete", passed: rows.length > 0 && rows.every(({ passed }) => passed), rows };
}
