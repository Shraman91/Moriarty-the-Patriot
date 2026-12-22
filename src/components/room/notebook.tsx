"use client";

import { BookOpen, PenLine } from "lucide-react";
import { useGame } from "@/engine/store";
import { emptyProgress, hasSolved } from "@/engine/room";
import type { Case } from "@/engine/schema";

export function Notebook({ files }: { files: Case[] }) {
  const notes = useGame((state) => state.notebook);
  const writeNote = useGame((state) => state.writeNote);
  const cases = useGame((state) => state.cases);
  const concepts = new Map<string, { title: string; note: string }>();

  for (const file of files) {
    if (file.status !== "playable") continue;
    const progress = cases[file.id] ?? emptyProgress;
    const learned = new Set(file.rooms.flatMap(({ puzzles }) => puzzles
      .filter(({ id }) => hasSolved(progress, id)).map(({ concept }) => concept)));
    for (const concept of file.curriculum) {
      if (learned.has(concept.id)) concepts.set(concept.id, concept);
    }
  }

  return (
    <div className="notebook-workspace">
      <section className="notes-sheet" aria-labelledby="field-notes-label">
        <header className="notes-sheet-header">
          <PenLine size={18} aria-hidden="true" />
          <h2 id="field-notes-label">Your notes</h2>
          <span>Saved on this device</span>
        </header>
        <textarea aria-labelledby="field-notes-label" value={notes} rows={12}
          placeholder="What did the evidence reveal?"
          onChange={(event) => writeNote(event.target.value)} />
      </section>
      <section className="learned-index" aria-labelledby="learned-index-label">
        <header className="learned-index-header">
          <BookOpen size={19} aria-hidden="true" />
          <h2 id="learned-index-label">Lessons from the field</h2>
          {!!concepts.size && <span>{concepts.size} recorded</span>}
        </header>
        <div className="learned-index-body">
          {concepts.size ? <dl>{Array.from(concepts, ([id, concept]) => (
            <div key={id}><dt>{concept.title}</dt><dd>{concept.note}</dd></div>
          ))}</dl> : <p>Solve a clue to record the programming concept you used.</p>}
        </div>
      </section>
    </div>
  );
}
