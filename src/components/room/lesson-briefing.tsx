"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import type { PlayableCase } from "@/engine/schema";
import { execute } from "@/runner/sandbox";
import { inspectorNote, timeoutNote, unavailableNote } from "@/runner/notes";
import { SceneIllustration } from "./scene-illustration";

type Snippet = PlayableCase["briefing"]["snippets"][number];

function Example({ snippet }: { snippet: Snippet }) {
  const [input, setInput] = useState(snippet.stdin.join("\n"));
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState(snippet.code);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  async function run() {
    if (pending.current) return;
    const signal = new AbortController();
    pending.current = signal;
    setBusy(true);
    const result = await execute({
      language: snippet.language, source, target: { mode: "stdout" },
      inputs: [{ args: [], stdin: input ? input.split("\n") : [] }],
    }, signal.signal);
    if (signal.signal.aborted) return;
    pending.current = null;
    setBusy(false);
    if (result.status === "timeout") setOutput(timeoutNote);
    else if (result.status === "unavailable") setOutput(unavailableNote(snippet.language));
    else {
      const sample = result.samples[0];
      setOutput(sample?.error ? inspectorNote(sample.error) : sample?.stdout || "No output from this example.");
    }
  }

  return (
    <details className="lesson-example" open>
      <summary>{snippet.title}</summary>
      <label className="study-field">Example code
        <textarea spellCheck={false} rows={Math.min(8, snippet.code.split("\n").length + 1)} value={source}
          onChange={(event) => setSource(event.target.value)} />
      </label>
      {snippet.stdin.length > 0 && <label className="study-field">Program input
        <textarea rows={2} spellCheck={false} value={input} onChange={(event) => setInput(event.target.value)} />
      </label>}
      <button type="button" className="small-brass" onClick={run} disabled={busy}><Play size={16} /> {busy ? "Running…" : "Run example"}</button>
      {output && <pre className="code-snippet" aria-live="polite">{output}</pre>}
    </details>
  );
}

export function LessonBriefing({ file, begin }: { file: PlayableCase; begin: () => void }) {
  return (
    <section className="lesson-briefing">
      <div className="lesson-opening">
        <SceneIllustration scene={file.rooms[0].scene} briefing />
        {file.briefing.passages.map((passage) => <p key={passage}>{passage}</p>)}
      </div>
      {file.briefing.snippets.map((snippet) => <Example key={snippet.id} snippet={snippet} />)}
      <details><summary>Persons of interest</summary><dl>{file.suspects.map((suspect) => (
        <div key={suspect.id}><dt>{suspect.name}</dt><dd>{suspect.description}</dd></div>
      ))}</dl></details>
      <button type="button" className="small-brass room-next" onClick={begin}>Begin examining the room <ArrowRight size={16} aria-hidden="true" /></button>
    </section>
  );
}
