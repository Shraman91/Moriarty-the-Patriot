"use client";

import { useEffect, useRef, useState } from "react";
import { AlignLeft, Play, Square } from "lucide-react";
import study from "../../content/study.json";
import type { Language } from "@/engine/schema";
import { useGame } from "@/engine/store";
import { execute } from "@/runner/sandbox";
import { CodeEditor } from "@/components/code-editor";
import { inspectorNote, timeoutNote, unavailableNote } from "@/runner/notes";
import type { ExecutionResult } from "@/runner/types";

export function StudyDesk() {
  const [language, setLanguage] = useState<Language>("python");
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<ExecutionResult>();
  const [stage, setStage] = useState<"loading" | "running">();
  const busy = stage !== undefined;
  const currentRun = useRef<AbortController | null>(null);
  const saved = useGame((state) => state.snippets[language]);
  const saveSnippet = useGame((state) => state.saveSnippet);
  const source = saved ?? study[language];
  const sample = result?.status === "complete" ? result.samples[0] : undefined;

  useEffect(() => () => currentRun.current?.abort(), []);

  async function run() {
    if (currentRun.current) return;
    const controller = new AbortController();
    currentRun.current = controller;
    setStage("loading");
    setResult(undefined);
    const next = await execute({
      language,
      source,
      target: { mode: "stdout" },
      inputs: [{ args: [], stdin: stdin ? stdin.replaceAll("\r\n", "\n").split("\n") : [] }],
    }, controller.signal, () => setStage("running"));
    if (currentRun.current !== controller) return;
    setResult(next);
    setStage(undefined);
    currentRun.current = null;
  }

  function stop() {
    currentRun.current?.abort();
    currentRun.current = null;
    setStage(undefined);
  }

  return (
    <div className="workbench-grid">
      <section className="workbench-editor" aria-label="Write a program">
        <div className="study-toolbar">
          <label>Language <select value={language} disabled={busy} onChange={(event) => {
            setLanguage(event.target.value === "javascript" ? "javascript" : "python");
            setResult(undefined);
          }}>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
          </select></label>
          <button type="button" className="brass-primary" onClick={busy ? stop : run}>
            {busy ? <><Square size={15} aria-hidden="true" /> Stop</> : <><Play size={15} aria-hidden="true" /> Run code</>}
          </button>
        </div>
        <CodeEditor language={language} value={source} onChange={(value) => saveSnippet(language, value)} />
      </section>
      <aside className="workbench-terminal" aria-label="Input and results">
        <header className="workbench-input-heading"><AlignLeft size={18} aria-hidden="true" /><h2>Program input</h2></header>
        <label className="study-field">
          <small>One response per line.</small>
          <textarea aria-label="Program input" value={stdin} onChange={(event) => setStdin(event.target.value)} rows={3} spellCheck={false} />
        </label>
        <section className="study-output" aria-label="Workshop output" aria-live="polite" aria-busy={busy}>
          <h2>Lab report</h2>
          {stage === "loading" && <p>Preparing the workshop…</p>}
          {stage === "running" && <p>Running your code…</p>}
          {!busy && !result && <p>Your program’s output will appear here.</p>}
          {result?.status === "timeout" && <p>{timeoutNote}</p>}
          {result?.status === "unavailable" && <p>{unavailableNote(language)}</p>}
          {sample?.error && <p><strong>Inspector’s notes.</strong> {inspectorNote(sample.error)}</p>}
          {sample && <pre>{[sample.stdout, sample.stderr, sample.error].filter(Boolean).join("\n") || "The program returned no output."}</pre>}
        </section>
      </aside>
    </div>
  );
}
