"use client";

import { Lightbulb, Sparkle } from "lucide-react";
import { insightCosts } from "@/engine/scoring";
import { emptyProgress } from "@/engine/room";
import type { PlayableCase, Puzzle } from "@/engine/schema";
import { useGame } from "@/engine/store";

const steps = ["Nudge", "Concept reminder", "Near-solution"];

export function WatsonHelper({ file, puzzle }: { file: PlayableCase; puzzle: Puzzle }) {
  const count = useGame((state) => (state.cases[file.id] ?? emptyProgress).hints[puzzle.id] ?? 0);
  const insight = useGame((state) => state.insight);
  const revealHint = useGame((state) => state.revealHint);
  const cost: number | undefined = insightCosts[count];
  return (
    <aside className="watson-helper">
      <h3><Lightbulb size={16} aria-hidden="true" /> Watson.js</h3>
      <div aria-live="polite">
        {puzzle.hints.slice(0, count).map((hint, index) => <p key={steps[index]}><strong>{steps[index]}.</strong> {hint}</p>)}
      </div>
      {cost !== undefined && <button type="button" className="small-brass" disabled={insight < cost} onClick={() => revealHint(file, puzzle.id)}>
        <Sparkle size={14} aria-hidden="true" /> {steps[count]} · {cost} Insight
      </button>}
    </aside>
  );
}
