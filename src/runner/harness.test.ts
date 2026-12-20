import { describe, expect, it, vi } from "vitest";
import type { CodingPuzzle } from "../engine/schema";
import { testCode } from "./harness";
import { inspectorNote } from "./notes";
import type { Executor } from "./types";

const puzzle: CodingPuzzle = {
  id: "receipt", type: "write", layer: 3, concept: "printing", language: "python",
  title: "Receipt", prompt: "Print the receipt.", starter: "", target: { mode: "stdout" },
  requires: [], awards: [], hints: ["Use print.", "Read the example.", "Put the value inside print."],
  success: "The drawer opens.", feedback: "Check the amount.",
  tests: [
    { id: "visible", label: "Print five", expected: "5", args: [], stdin: ["5"], hidden: false },
    { id: "hidden", label: "Print nine", expected: "9", args: [], stdin: ["9"], hidden: true },
  ],
};

describe("lab reports", () => {
  it("requires visible and hidden passes and excludes hidden details from reports", async () => {
    const runner = vi.fn<Executor>().mockResolvedValue({
      status: "complete",
      samples: [{ stdout: "5\r\n", stderr: "" }, { stdout: "8\n", stderr: "" }],
    });
    const report = await testCode(puzzle, "print(input())", runner);
    expect(report.passed).toBe(false);
    expect(report.rows[0]).toMatchObject({ passed: true, actual: "5" });
    expect(report.rows[1]).toEqual({ id: "hidden", label: "Sealed test 1", hidden: true, passed: false });
    expect(runner.mock.calls[0][0].inputs[1]).toEqual({ args: [], stdin: ["9"] });
  });

  it("translates Python tracebacks and reports deadline expiry gently", async () => {
    expect(inspectorNote('File "<investigation>", line 2\nIndentationError: unexpected indent')).toMatch(/^Line 2.*spaces/);
    const timedOut: Executor = async () => ({ status: "timeout" });
    const report = await testCode(puzzle, "while True: pass", timedOut);
    expect(report.status).toBe("timeout");
    expect(report.note).toContain("loop");
  });
});
