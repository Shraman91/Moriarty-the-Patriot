"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Circle, ClipboardList, Fingerprint, KeyRound, LockKeyhole, MapPin, Network, RotateCcw, Sparkle, TrendingUp } from "lucide-react";
import { AudioToggle } from "@/components/preferences";
import { caseFinished, emptyProgress, hasSolved, puzzleBlock, roomOpen } from "@/engine/room";
import type { PlayableCase, Room } from "@/engine/schema";
import { rankFor } from "@/engine/scoring";
import { useGame } from "@/engine/store";
import { usePreferences } from "@/lib/preferences";
import { Dossier } from "./dossier";
import { Inventory } from "./inventory";
import { RoomScene, type HotspotState } from "./room-scene";
import { PuzzleDossier } from "./puzzle-dossier";
import { LessonBriefing } from "./lesson-briefing";
import { RoomTimer } from "./room-timer";
import { useGameReady } from "./game-ready";

export function RoomView({ file, room, nextInvestigation }: {
  file: PlayableCase;
  room: Room;
  nextInvestigation?: { title: string; href: string };
}) {
  const ready = useGameReady();
  const progress = useGame((state) => state.cases[file.id] ?? emptyProgress);
  const endingId = useGame((state) => state.endings[file.id]);
  const insight = useGame((state) => state.insight);
  const xp = useGame((state) => state.xp);
  const visit = useGame((state) => state.visit);
  const briefed = useGame((state) => state.briefed.includes(file.id));
  const readBriefing = useGame((state) => state.readBriefing);
  const [briefing, setBriefing] = useState(false);
  const [pointed, setPointed] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const [replay, setReplay] = useState<{ started: number; solved?: number }>();
  const timer = usePreferences((state) => state.timer);
  const [examining, setExamining] = useState<{ type: "puzzle" | "evidence"; id: string }>();
  const selected = examining?.type === "puzzle" ? room.puzzles.find(({ id }) => id === examining.id) : undefined;
  const clue = examining?.type === "evidence" ? file.evidence.find(({ id }) => id === examining.id) : undefined;
  const closed = !roomOpen(file, room.id, progress);
  const masterOpen = hasSolved(progress, room.lock);
  const roomIndex = file.rooms.findIndex(({ id }) => id === room.id);
  const next = file.rooms[roomIndex + 1];
  const rank = rankFor(xp);
  const inspect = (id: string) => setExamining({ type: "puzzle", id });
  const states: Record<string, HotspotState> = Object.fromEntries(room.puzzles.map((puzzle) => [
    puzzle.id, hasSolved(progress, puzzle.id) ? "solved" : puzzleBlock(file, room, puzzle, progress) ? "locked" : "open",
  ]));
  const active = focused ?? pointed;
  const examined = room.hotspots.filter(({ puzzle }) => states[puzzle] === "solved").length;

  useEffect(() => {
    if (ready && !closed) visit(file, room.id);
  }, [closed, file, ready, room.id, visit]);

  return (
    <main className="play-layout" id="main-content" tabIndex={-1}>
      <header className="play-head">
        <Link href="/cases" className="back-link"><ArrowLeft size={16} /> Case Files</Link>
        <nav aria-label="Investigation tools">
          <Link href="/notebook"><BookOpen size={17} /> Notebook</Link>
          <Link href="/board"><Network size={17} /> Case Board</Link>
          <Link href="/progress"><TrendingUp size={17} /> Progress</Link>
          <button type="button" className="small-brass" onClick={() => setBriefing(true)}><ClipboardList size={16} /> Briefing</button>
        </nav>
        <AudioToggle />
      </header>
      <header className="play-case-title">
        <div>
          <p className="room-kicker"><span>{String(file.number).padStart(2, "0")}</span> {file.title}</p>
          <h1>{room.title}</h1>
          <p className="room-description">{room.description}</p>
        </div>
        <nav className="room-route" aria-label="Rooms in this case">
          <span className="room-district"><MapPin size={14} aria-hidden="true" /> {file.location}</span>
          <ol>{file.rooms.map((step, index) => {
            const current = step.id === room.id;
            const accessible = ready && roomOpen(file, step.id, progress);
            const complete = ready && hasSolved(progress, step.lock);
            const StepIcon = complete ? Check : accessible ? Circle : LockKeyhole;
            const label = `Room ${index + 1}: ${step.title}${complete ? ", solved" : accessible ? "" : ", locked"}`;
            return <li key={step.id} data-current={current}>
              {accessible && !current ? (
                <Link href={`/play/${file.id}/${step.id}`} aria-label={label} title={label}>
                  <StepIcon size={13} aria-hidden="true" /> {index + 1}
                </Link>
              ) : (
                <span aria-current={current ? "step" : undefined} aria-label={label} title={label}>
                  <StepIcon size={13} aria-hidden="true" /> {index + 1}
                </span>
              )}
            </li>;
          })}</ol>
        </nav>
      </header>
      {!ready ? <p role="status">Opening the case file…</p> : closed ? (
        <p className="paper-notice"><LockKeyhole size={17} /> The previous room’s lock is still closed.</p>
      ) : (
        <>
          <div className="room-workspace">
            <section className="room-field" aria-label="Investigation scene">
              <RoomScene scene={room.scene} hotspots={room.hotspots} states={states} active={active}
                point={setPointed} focus={setFocused} inspect={inspect} />
              <div className="play-status">
                <div className="room-rank"><Fingerprint size={17} aria-hidden="true" /> <strong>{rank.current.name}</strong><span>{xp} XP</span></div>
                <meter value={xp} max={rank.next?.xp ?? xp} min={0} aria-label="Experience towards next rank" />
                {timer && <RoomTimer key={replay?.started ?? room.id} id={`${file.id}/${room.id}`} solvedAt={replay ? replay.solved : progress.solved[room.lock]} />}
                <span className="insight-count"><Sparkle size={15} aria-hidden="true" /> {insight} Insight</span>
              </div>
            </section>
            <aside className="room-evidence-rail" aria-label="Room objects and evidence">
              <section className="room-actions">
                <header className="room-panel-head"><h2>Room objects</h2><span>{examined}/{room.hotspots.length} solved</span></header>
                <div className="object-index" role="group" aria-label="Examine room objects">
                  {room.hotspots.map((spot, index) => (
                    <button key={spot.id} className="object-entry" type="button" data-active={active === spot.puzzle}
                      data-state={states[spot.puzzle]} aria-describedby={`hotspot-state-${spot.id}`} onClick={() => inspect(spot.puzzle)}
                      onPointerEnter={() => setPointed(spot.puzzle)} onPointerLeave={() => setPointed(undefined)}
                      onFocus={() => setFocused(spot.puzzle)} onBlur={() => setFocused(undefined)}>
                      <span className="object-index-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                      <span>{spot.label}</span>
                      {states[spot.puzzle] === "solved" ? <Check size={15} aria-hidden="true" /> : states[spot.puzzle] === "locked"
                        ? <LockKeyhole size={14} aria-hidden="true" /> : <ChevronRight size={17} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
                {masterOpen && <div className="room-unlocked-actions">
                  <button className="small-brass" type="button" onClick={() => inspect(room.callingCard.puzzle)}><KeyRound size={15} /> {room.callingCard.title}</button>
                  {next && <Link className="small-brass room-next" href={`/play/${file.id}/${next.id}`}>Next room <ArrowRight size={16} /></Link>}
                  {!next && nextInvestigation && caseFinished(file, progress, endingId) && (
                    <Link className="small-brass room-next" href={nextInvestigation.href}>Next case · {nextInvestigation.title} <ArrowRight size={16} /></Link>
                  )}
                  <button className="small-brass" type="button" onClick={() => setReplay(replay ? undefined : { started: Date.now() })}>
                    <RotateCcw size={15} /> {replay ? "Leave replay" : "Replay this room"}
                  </button>
                </div>}
              </section>
              <Inventory evidence={file.evidence} collected={progress.evidence} onRead={(id) => setExamining({ type: "evidence", id })} />
            </aside>
          </div>
        </>
      )}
      {selected && (
        <PuzzleDossier key={selected.id} file={file} room={room} puzzle={selected} close={() => setExamining(undefined)}
          practice={Boolean(replay)} onReplayLock={() => setReplay((session) => session && !session.solved ? { ...session, solved: Date.now() } : session)} />
      )}
      {clue && <Dossier title={clue.title} label="Evidence" close={() => setExamining(undefined)}><p>{clue.body}</p></Dossier>}
      {ready && !closed && (!briefed || briefing) && (
        <Dossier title={file.briefing.title} label="Lesson briefing" close={() => { readBriefing(file.id); setBriefing(false); }}>
          <LessonBriefing file={file} begin={() => { readBriefing(file.id); setBriefing(false); }} />
        </Dossier>
      )}
    </main>
  );
}
