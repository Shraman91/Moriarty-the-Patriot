"use client";

import { useState } from "react";
import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import { emptyProgress, hasSolved, puzzleBlock } from "@/engine/room";
import { checkAnswer, isCodingPuzzle, type PaperAnswer } from "@/engine/answers";
import type { PlayableCase, Puzzle, Room } from "@/engine/schema";
import { useGame } from "@/engine/store";
import { playSound } from "@/lib/audio";
import { PuzzleRenderer } from "@/components/puzzles/puzzle-renderer";
import { Dossier } from "./dossier";
import { WatsonHelper } from "./watson-helper";

const blocks = {
  room: "The previous room’s lock is still closed.",
  evidence: "You’re missing evidence for this line of inquiry.",
  layer: "Examine the earlier clues in this room first.",
  lock: "Open the master lock before examining this.",
};

const puzzleLabels: Record<Puzzle["type"], string> = {
  interrogation: "Interrogation", fill: "Code fragments", parsons: "Code reconstruction",
  trace: "Trace output", debug: "Debugging", write: "Programming", cipher: "Cipher", deduction: "Deduction",
};

export function PuzzleDossier({ file, room, puzzle, close, practice, onReplayLock }: {
  file: PlayableCase;
  room: Room;
  puzzle: Puzzle;
  close: () => void;
  practice: boolean;
  onReplayLock: () => void;
}) {
  const progress = useGame((state) => state.cases[file.id] ?? emptyProgress);
  const submit = useGame((state) => state.submit);
  const endingId = useGame((state) => state.endings[file.id]);
  const chooseEnding = useGame((state) => state.chooseEnding);
  const [practiceSolved, setPracticeSolved] = useState(false);
  const solved = practice ? practiceSolved : hasSolved(progress, puzzle.id);
  const [active] = useState(!solved);
  const [wrong, setWrong] = useState("");
  const barrier = puzzleBlock(file, room, puzzle, progress);
  const attempts = progress.attempted[puzzle.id] ?? 0;
  const card = room.callingCard.puzzle === puzzle.id;
  const ending = file.endings?.find(({ id }) => id === endingId);
  const concept = file.curriculum.find(({ id }) => id === puzzle.concept);
  const missing = barrier === "evidence"
    ? file.evidence.filter(({ id }) => puzzle.requires.includes(id) && !progress.evidence.includes(id)) : [];

  function answer(value: PaperAnswer | boolean) {
    const correct = isCodingPuzzle(puzzle) ? value === true : typeof value !== "boolean" && checkAnswer(puzzle, value);
    const result = practice ? (correct ? "solved" : "incorrect") : submit(file, puzzle.id, value);
    if (result === "solved") {
      setWrong("");
      playSound("lock");
      if (practice) {
        setPracticeSolved(true);
        if (puzzle.id === room.lock) onReplayLock();
      }
    } else if (result === "incorrect") {
      const reply = puzzle.type === "interrogation" && puzzle.choices.find(({ id }) => id === value);
      setWrong(reply ? reply.feedback ?? puzzle.feedback : puzzle.feedback);
    }
  }

  return (
    <Dossier title={puzzle.title} label={[puzzleLabels[puzzle.type], concept?.title].filter(Boolean).join(" / ")} close={close}>
      <p className="puzzle-prompt">{puzzle.prompt}</p>
      {barrier && !solved && (
        <div className="room-barrier">
          <LockKeyhole size={18} aria-hidden="true" />
          <div>
            <p>{blocks[barrier]}</p>
            {missing.length > 0 && <ul aria-label="Required evidence">{missing.map(({ id, title }) => <li key={id}>{title}</li>)}</ul>}
          </div>
        </div>
      )}
      {active && !barrier && <fieldset disabled={solved} className="challenge-container">
        <legend className="sr-only">Puzzle answer</legend>
        <PuzzleRenderer caseId={file.id} puzzle={puzzle} submit={answer} />
      </fieldset>}
      {wrong && !solved && <div aria-live="polite"><p className="puzzle-feedback" key={attempts}>{wrong}</p></div>}
      {solved && (
        <div role="status" className="puzzle-solved">
          <p className="unlock-result"><LockKeyholeOpen aria-hidden="true" size={18} /> {puzzle.success}</p>
          {card && <blockquote className="calling-letter">{room.callingCard.message}<cite>— Professor Moriarty</cite></blockquote>}
          {puzzle.id === file.accusation && <p>{file.summary}</p>}
        </div>
      )}
      {solved && !practice && puzzle.id === file.accusation && file.endings && (
        <div aria-live="polite">
          {ending ? <section className="calling-letter" aria-label="Case outcome">
            <h3>{ending.title}</h3>
            <p>{ending.outcome}</p>
          </section> : (
            <section className="choice-list" aria-label="Choose an ending">
              {file.endings.map(({ id, title }) => <button className="small-brass" type="button" key={id}
                onClick={() => chooseEnding(file, id)}>{title}</button>)}
            </section>
          )}
        </div>
      )}
      {!solved && !barrier && !practice && <WatsonHelper file={file} puzzle={puzzle} />}
    </Dossier>
  );
}
