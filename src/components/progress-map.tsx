"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, CalendarClock, Check, ChevronDown, Circle, Clock3, LockKeyhole, PencilLine, Shield, Sparkles } from "lucide-react";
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
  const mastery = files.map((file) => {
    const progress = state.cases[file.id] ?? emptyProgress;
    const puzzles = file.status === "playable" ? file.rooms.flatMap(({ puzzles }) => puzzles) : [];
    return {
      id: file.id,
      title: file.title,
      concepts: file.curriculum.map((concept) => ({
        ...concept,
        level: masteryFor(progress, puzzles.filter((puzzle) => puzzle.concept === concept.id).map(({ id }) => id)),
      })),
    };
  });
  const replay = files.flatMap((file) => {
    if (file.status !== "playable") return [];
    const progress = state.cases[file.id] ?? emptyProgress;
    const rooms = file.rooms.filter((room) => roomOpen(file, room.id, progress) && hasSolved(progress, room.lock));
    return rooms.length ? [{ id: file.id, title: file.title, rooms }] : [];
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
        <div className="rank-identity">
          <span className="rank-mark"><Shield size={32} strokeWidth={1.25} aria-hidden="true" /></span>
          <div><p className="records-kicker">Field rank</p><h2>{rank.current.name}</h2></div>
        </div>
        <div className="rank-track">
          <p><strong>{state.xp} XP</strong><span>{rank.next ? `${rank.next.xp} XP for ${rank.next.name}` : "Highest rank reached"}</span></p>
          {rank.next && <meter aria-label="Experience towards next rank" min={rank.current.xp} value={state.xp} max={rank.next.xp} />}
          <p className="rank-summary"><span>{finished.length} cases closed</span><span>{state.streak} consecutive solves</span></p>
        </div>
      </section>
      <div className="progress-columns">
        <div className="progress-stack">
          <section className="gallery">
            <h2>Mastery map</h2>
            <div className="mastery-map">{mastery.map(({ id, title, concepts }) => (
              <section key={id} className="mastery-case">
                <h3>{title}</h3>
                <ul>{concepts.map(({ id: conceptId, title: name, note, level }) => (
                  <li key={conceptId} data-mastery={level} title={note}>
                    {level === "steady" ? <Check size={14} aria-hidden="true" /> : level === "review" ? <PencilLine size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
                    <span>{name}</span><small>{level === "steady" ? "Learned" : level === "review" ? "Review" : "Unseen"}</small>
                  </li>
                ))}</ul>
              </section>
            ))}</div>
          </section>
          <section className="gallery">
            <h2>Achievements</h2>
            <ul className="achievement-list">{badges.map(({ title, won }) => (
              <li key={title} data-earned={won}>{won ? <Award size={21} aria-hidden="true" /> : <LockKeyhole size={18} aria-hidden="true" />}<div>{title}<small>{won ? "Earned" : "Locked"}</small></div></li>
            ))}</ul>
          </section>
        </div>
        <aside className="progress-stack" aria-label="Practice desk">
          <section className="gallery daily-gallery">
            <p className="records-kicker"><CalendarClock size={14} aria-hidden="true" /> {now.toLocaleDateString(undefined, { month: "long", day: "numeric" })}</p>
            <h2>Daily Case</h2>
            <button className="small-brass gallery-action" type="button" onClick={() => pick(dailyKey, daily, 15)}>
              {state.challenges[dailyKey] ? "Review today’s case" : daily.title}<ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </section>
          <section className="gallery">
            <h2>Case Replay</h2>
            <div className="replay-files">{replay.length ? replay.map((file) => (
              <details key={file.id}>
                <summary>{file.title}<ChevronDown size={15} aria-hidden="true" /></summary>
                <ul>{file.rooms.map((room) => <li key={room.id}><Link href={`/play/${file.id}/${room.id}`}>{room.title}<ArrowUpRight size={13} aria-hidden="true" /></Link></li>)}</ul>
              </details>
            )) : <p className="gallery-hint">Solved rooms appear here.</p>}</div>
            <h3>Cold Cases</h3>
            <div className="gallery-actions">{cold.length ? cold.map(({ puzzle }) => <button className="small-brass gallery-action" key={puzzle.id} type="button" onClick={() => pick(`cold/${puzzle.id}`, puzzle, 25)}>{puzzle.title}<Sparkles size={14} aria-hidden="true" /></button>)
              : <p className="gallery-hint">Close an investigation to unlock its remixed challenge.</p>}</div>
          </section>
          <section className="gallery">
            <h2>Cold Case Review</h2>
            <div className="gallery-actions">{due.length ? due.map(({ puzzle }) => <button className="small-brass gallery-action" key={puzzle.id} type="button" onClick={() => pick(`review/${puzzle.id}`, puzzle, 10)}>{puzzle.title}<ArrowUpRight size={14} aria-hidden="true" /></button>)
              : <p className="gallery-hint"><Clock3 size={15} aria-hidden="true" /> Review questions appear after you’ve had time away from a concept.</p>}</div>
          </section>
        </aside>
      </div>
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
