"use client";

import { BookOpen } from "lucide-react";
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
    <section className="paper-notice notebook">
      <h2><BookOpen size={23} /> Lessons from the field</h2>
      {concepts.size ? <dl>{Array.from(concepts, ([id, concept]) => (
        <div key={id}><dt>{concept.title}</dt><dd>{concept.note}</dd></div>
      ))}</dl> : <p>Solve a clue to record the programming concept you used.</p>}
      <label>Your notes
        <textarea value={notes} rows={8} onChange={(event) => writeNote(event.target.value)} />
      </label>
    </section>
  );
}
