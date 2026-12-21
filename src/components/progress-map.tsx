"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Circle, Hourglass, PencilLine } from "lucide-react";
import type { Case, Puzzle } from "@/engine/schema";
import { caseFinished, emptyProgress, hasSolved, roomOpen } from "@/engine/room";
import { masteryFor, rankFor } from "@/engine/scoring";
import { checkAnswer, isCodingPuzzle, type PaperAnswer } from "@/engine/answers";
import { dailySeed, reviewDelay, type practiceSchema } from "@/engine/practice";
import { useGame } from "@/engine/store";
import type { z } from "zod";
import { CallingCardGallery } from "./calling-cards";
import { Dossier } from "./room/dossier";
import { useGameReady } from "./room/game-ready";
import { PuzzleRenderer } from "./puzzles/puzzle-renderer";

type Practice = z.infer<typeof practiceSchema>;
type Selection = { key: string; puzzle: Puzzle; xp: number };

export function ProgressMap({ files, practice }: { files: Case[]; practice: Practice }) {
  const ready = useGameReady();
  const state = useGame();
  const [selected, setSelected] = useState<Selection>();
  const [feedback, setFeedback] = useState("");
  if (!ready) return <p role="status">Retrieving your records…</p>;
  const now = new Date();
  const finished = files.filter((file) => file.status === "playable"
    && caseFinished(file, state.cases[file.id] ?? emptyProgress, state.endings[file.id]));
  const hasNoHints = finished.some((file) => Object.values(state.cases[file.id]?.hints ?? {}).every((count) => count === 0));
  const solvedByKind = (predicate: (puzzle: Puzzle) => boolean) => files.reduce((total, file) =>
    total + (file.status === "playable" ? file.rooms.flatMap(({ puzzles }) => puzzles)
      .filter((puzzle) => predicate(puzzle) && hasSolved(state.cases[file.id] ?? emptyProgress, puzzle.id)).length : 0), 0);
  const badges = [
    { title: "No Hints Used", won: hasNoHints },
    { title: "Loop Master", won: solvedByKind(({ concept }) => concept === "loops") >= 3 },
    { title: "Fixed 5 Bugs", won: solvedByKind(({ type }) => type === "debug") >= 5 },
  ];
  const day = dailySeed(now);
  const daily = practice.daily[day % practice.daily.length].puzzle;
  const dailyKey = `daily/${day}`;
  const rank = rankFor(state.xp);
  const cold = practice.cold.filter(({ caseId }) => finished.some(({ id }) => id === caseId));
  const due = practice.review.filter(({ caseId, puzzle }) => {
    const file = files.find(({ id }) => id === caseId);
    if (file?.status !== "playable") return false;
    const times = file.rooms.flatMap(({ puzzles }) => puzzles
      .filter(({ concept }) => concept === puzzle.concept)
      .map(({ id }) => state.cases[caseId]?.solved[id] ?? 0)).filter(Boolean);
    return times.length > 0 && reviewDelay(now.getTime(), Math.min(...times), state.challenges[`review/${puzzle.id}`] ?? 0);
  });
  const pick = (key: string, puzzle: Puzzle, xp: number) => { setFeedback(""); setSelected({ key, puzzle, xp }); };
  function answer(value: PaperAnswer | boolean) {
    if (!selected) return;
    const { puzzle } = selected;
    const correct = isCodingPuzzle(puzzle) ? value === true : typeof value !== "boolean" && checkAnswer(puzzle, value);
    if (correct) state.finishChallenge(selected.key, selected.xp);
    setFeedback(correct ? puzzle.success : puzzle.feedback);
  }

  return (
    <div className="progress-layout">
      <section className="progress-rank">
        <Award size={25} /><div><h2>{rank.current.name}</h2><p>{state.xp} XP · {state.streak} consecutive solves</p></div>
        {rank.next && <meter aria-label="Experience towards next rank" value={state.xp} max={rank.next.xp} />}
      </section>
      <section className="gallery">
        <h2>Mastery map</h2>
        <div className="mastery-map">{files.flatMap((file) => file.curriculum.map((concept) => {
          const ids = file.status === "playable" ? file.rooms.flatMap(({ puzzles }) => puzzles.filter((puzzle) => puzzle.concept === concept.id).map(({ id }) => id)) : [];
          const mastery = masteryFor(state.cases[file.id] ?? emptyProgress, ids);
          return <div key={`${file.id}/${concept.id}`} data-mastery={mastery} title={concept.note}>
            {mastery === "steady" ? <CheckCircle2 size={17} /> : mastery === "review" ? <PencilLine size={17} /> : <Circle size={17} />}
            <span>{concept.title}<small>{mastery === "steady" ? "Learned" : mastery === "review" ? "Worth reviewing" : "Unseen"}</small></span>
          </div>;
        }))}</div>
      </section>
      <section className="gallery">
        <h2>Achievements</h2>
        <ul className="achievement-list">{badges.map(({ title, won }) => <li key={title}><Award size={17} /> {title}<small>{won ? "Earned" : "Locked"}</small></li>)}</ul>
      </section>
      <section className="gallery">
        <h2>Daily Case</h2>
        <button className="small-brass" type="button" onClick={() => pick(dailyKey, daily, 15)}>
          {state.challenges[dailyKey] ? "Review today’s case" : daily.title}
        </button>
      </section>
      <section className="gallery">
        <h2>Case Replay</h2>
        <div className="object-index">{files.flatMap((file) => file.status === "playable" ? file.rooms
          .filter((room) => roomOpen(file, room.id, state.cases[file.id] ?? emptyProgress) && hasSolved(state.cases[file.id] ?? emptyProgress, room.lock))
          .map((room) => <Link className="small-brass" key={`${file.id}/${room.id}`} href={`/play/${file.id}/${room.id}`}>{room.title}</Link>) : [])}</div>
        <h3>Cold Cases</h3>
        {cold.length ? cold.map(({ puzzle }) => <button className="small-brass" key={puzzle.id} type="button" onClick={() => pick(`cold/${puzzle.id}`, puzzle, 25)}>{puzzle.title}</button>)
          : <p>Close an investigation to unlock its remixed challenge.</p>}
      </section>
      <section className="gallery">
        <h2>Cold Case Review</h2>
        {due.length ? due.map(({ puzzle }) => <button className="small-brass" key={puzzle.id} type="button" onClick={() => pick(`review/${puzzle.id}`, puzzle, 10)}>{puzzle.title}</button>)
          : <p><Hourglass size={15} /> Review questions appear after you’ve had time away from a concept.</p>}
      </section>
      <CallingCardGallery files={files} />
      {selected && (
        <Dossier title={selected.puzzle.title} close={() => setSelected(undefined)}>
          <p>{selected.puzzle.prompt}</p>
          {(selected.key.startsWith("review/") ? feedback === selected.puzzle.success : state.challenges[selected.key]) ? <p className="puzzle-solved">{selected.puzzle.success}</p> :
            <PuzzleRenderer caseId="practice" puzzle={selected.puzzle} submit={answer} />}
          {feedback && feedback !== selected.puzzle.success && <p aria-live="polite">{feedback}</p>}
        </Dossier>
      )}
    </div>
  );
}
