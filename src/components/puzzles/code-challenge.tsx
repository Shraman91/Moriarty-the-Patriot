"use client";

import { useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, FlaskConical, LoaderCircle, Play } from "lucide-react";
import { CodeEditor } from "@/components/code-editor";
import type { CodingPuzzle } from "@/engine/schema";
import { useGame } from "@/engine/store";
import { testCode, type LabReport } from "@/runner/harness";

function display(value: unknown) {
  return typeof value === "string" ? JSON.stringify(value) : JSON.stringify(value) ?? "No value";
}

function Report({ report }: { report: LabReport }) {
  const passed = report.rows.filter((row) => row.passed).length;
  return (
    <section className="study-output lab-report" aria-live="polite" aria-label="Lab report">
      <header><h2><FlaskConical size={17} aria-hidden="true" /> Lab report</h2>
        {report.rows.length > 0 && <span>{passed}/{report.rows.length} passed</span>}
      </header>
      {report.note && <p>{report.note}</p>}
      <ul className="report-results">
        {report.rows.map((row) => (
          <li key={row.id} data-passed={row.passed}>
            <strong>{row.passed ? <CircleCheck size={16} aria-hidden="true" /> : <CircleAlert size={16} aria-hidden="true" />}
              {row.passed ? "Passed" : "Needs work"} · {row.label}</strong>
            {!row.hidden && !row.passed && <p>Expected <code>{display(row.expected)}</code>. Observed <code>{display(row.actual)}</code>.</p>}
            {row.note && <p>{row.note}</p>}
            {row.error && <pre>{row.error}</pre>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CodeChallenge({ puzzle, caseId, submit }: {
  puzzle: CodingPuzzle;
  caseId: string;
  submit: (passed: boolean) => void;
}) {
  const key = `${caseId}/${puzzle.id}`;
  const source = useGame((state) => state.snippets[key] ?? puzzle.starter);
  const saveSnippet = useGame((state) => state.saveSnippet);
  const [lab, setLab] = useState<LabReport>();
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function grade() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setLab(undefined);
    setBusy(true);
    const result = await testCode(puzzle, source, undefined, controller.signal);
    if (pending.current !== controller || controller.signal.aborted) return;
    setBusy(false);
    setLab(result);
    pending.current = null;
    if (result.status !== "unavailable") submit(result.passed);
  }

  return (
    <div className="challenge-fields">
      {puzzle.type === "cipher" && <p className="cipher-text">{puzzle.ciphertext}</p>}
      <CodeEditor value={source} language={puzzle.language} onChange={(value) => saveSnippet(key, value)} />
      <button className="small-brass submit-puzzle" type="button" disabled={busy} onClick={grade}>
        {busy ? <LoaderCircle className="lab-spinner" size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {busy ? "Running tests…" : "Run tests"}
      </button>
      {lab && <Report report={lab} />}
    </div>
  );
}
