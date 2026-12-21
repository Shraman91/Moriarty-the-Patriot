"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowRight, ArrowUpRight, FileText, Map as MapIcon, ScrollText, Stamp } from "lucide-react";
import type { Case, PlayableCase } from "@/engine/schema";
import { useGame } from "@/engine/store";
import { CaseBoardAtlas } from "./case-board-atlas";
import { Dossier } from "./room/dossier";
import { useGameReady } from "./room/game-ready";

type Position = { x: number; y: number };
type Card = PlayableCase["evidence"][number] & { key: string; caseId: string; number: string };
type Drag = { key: string; pointer: number; start: Position; position: Position; offset: Position; moved: boolean };
type Thread = { from: string; to: string };

const limit = (number: number, min: number, max: number) => Math.min(max, Math.max(min, number));

function pointerPosition(event: PointerEvent, canvas: HTMLDivElement): Position {
  const bounds = canvas.getBoundingClientRect();
  return { x: (event.clientX - bounds.left) * 100 / bounds.width, y: (event.clientY - bounds.top) * 100 / bounds.height };
}

function threadPath(from: Position, to: Position) {
  const middleX = (from.x + to.x) / 2;
  const middleY = (from.y + to.y) / 2 + Math.min(5, Math.hypot(to.x - from.x, to.y - from.y) / 8);
  return `M${from.x} ${from.y} Q${middleX} ${middleY} ${to.x} ${to.y}`;
}

function cardMaterial(id: string) {
  if (id.endsWith("-card") || id === "forged-seal") return { kind: "seal", Icon: Stamp };
  if (id.endsWith("-map")) return { kind: "map", Icon: MapIcon };
  if (/receipt|stub|bill|slip|ribbon|strip/.test(id)) return { kind: "slip", Icon: ScrollText };
  return { kind: "record", Icon: FileText };
}

export function CaseBoard({ files }: { files: Case[] }) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressedClick = useRef<string | null>(null);
  const positions = useGame((state) => state.pins);
  const progress = useGame((state) => state.cases);
  const lastRoom = useGame((state) => state.lastRoom);
  const movePin = useGame((state) => state.movePin);
  const ready = useGameReady();
  const [filter, setFilter] = useState("");
  const [preview, setPreview] = useState<{ key: string; position: Position }>();
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const [examining, setExamining] = useState<Card>();

  const playable = files.filter((file) => file.status === "playable");
  const clues: Card[] = playable
    .filter(({ id }) => !filter || id === filter)
    .flatMap((file) => file.evidence.flatMap((clue, index) => progress[file.id]?.evidence.includes(clue.id)
      ? [{ ...clue, key: `${file.id}/${clue.id}`, caseId: file.id, number: `${String(file.number).padStart(2, "0")}.${String(index + 1).padStart(2, "0")}` }]
      : []));
  const rows = Math.max(3, Math.ceil(clues.length / 3));
  const height = rows * 148;
  const constrain = ({ x, y }: Position) => ({
    x: limit(x, 16, 84),
    y: limit(y, 3600 / height, 100 - 9800 / height),
  });
  const points = new Map(clues.map(({ key }, index) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    const shift = col === 1 ? 5 : col === 0 ? 0 : -3;
    const initial = { x: 17 + col * 33, y: (row + 0.35) * 100 / rows + shift };
    const saved = preview?.key === key ? preview.position : positions[key] ?? initial;
    return [key, constrain(saved)];
  }));
  const threads = new Map<string, Thread>();
  for (const clue of clues) {
    for (const id of clue.links) {
      const to = `${clue.caseId}/${id}`;
      if (points.has(to)) threads.set([clue.key, to].sort().join("|"), { from: clue.key, to });
    }
  }
  const active = preview?.key ?? hover ?? focus;
  const related = (key: string) => Array.from(threads.values()).flatMap(({ from, to }) =>
    from === key ? [to] : to === key ? [from] : []);
  const highlighted = new Set(active ? [active, ...related(active)] : []);
  const linkedKeys = examining ? new Set(related(examining.key)) : new Set<string>();
  const relatedClues = clues.filter(({ key }) => linkedKeys.has(key));
  const returnTo = lastRoom ? `/play/${lastRoom.caseId}/${lastRoom.roomId}` : "/cases";

  function startDrag(event: PointerEvent<HTMLButtonElement>, key: string, position: Position) {
    if (event.button !== 0 || !board.current) return;
    const point = pointerPosition(event, board.current);
    suppressedClick.current = null;
    drag.current = {
      key, pointer: event.pointerId, start: { x: event.clientX, y: event.clientY }, position,
      offset: { x: position.x - point.x, y: position.y - point.y }, moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const state = drag.current;
    if (!state || !board.current || state.pointer !== event.pointerId) return;
    if (!state.moved && Math.hypot(event.clientX - state.start.x, event.clientY - state.start.y) < 5) return;
    const point = pointerPosition(event, board.current);
    state.moved = true;
    state.position = constrain({ x: point.x + state.offset.x, y: point.y + state.offset.y });
    setPreview({ key: state.key, position: state.position });
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const state = drag.current;
    if (!state || state.pointer !== event.pointerId) return;
    if (!cancelled && state.moved) {
      movePin(state.key, state.position);
      suppressedClick.current = state.key;
    }
    drag.current = null;
    setPreview(undefined);
  }

  function moveWithKeys(event: KeyboardEvent<HTMLButtonElement>, key: string, position: Position) {
    const moves = { ArrowUp: [0, -3], ArrowDown: [0, 3], ArrowLeft: [-3, 0], ArrowRight: [3, 0] } as const;
    const step = moves[event.key as keyof typeof moves];
    if (!step) return;
    event.preventDefault();
    const [x, y] = step;
    movePin(key, constrain({ x: position.x + x, y: position.y + y }));
  }

  function highlight(key: string) {
    return key === active ? "active" : highlighted.has(key) ? "related" : active ? "muted" : undefined;
  }

  return (
    <div className="board-workspace">
      <div className="board-toolbar">
        <div className="board-filter">
          <label htmlFor="board-case-filter">Case</label>
          <select id="board-case-filter" value={filter} disabled={!ready}
            onChange={(event) => { setFilter(event.target.value); setHover(undefined); setFocus(undefined); }}>
            <option value="">All cases</option>
            {playable.map((file) => <option key={file.id} value={file.id}>{file.title}</option>)}
          </select>
        </div>
        <p className="board-tally" aria-live="polite">
          <span className="signal-dot" aria-hidden="true" /> {clues.length} {clues.length === 1 ? "exhibit" : "exhibits"}
          <span aria-hidden="true">/</span> {threads.size} {threads.size === 1 ? "connection" : "connections"}
        </p>
      </div>
      <div className="board-layout" data-empty={clues.length === 0}>
        <div className="board-frame">
          <div className="case-board" ref={board} style={{ minHeight: height }} aria-label="Evidence canvas" role="group">
            <CaseBoardAtlas />
            <svg className="board-threads" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
              {Array.from(threads, ([key, { from, to }]) => {
                const path = threadPath(points.get(from)!, points.get(to)!);
                const traced = from === active || to === active;
                return (
                  <g key={key} className="board-thread" data-traced={traced} data-muted={Boolean(active && !traced)}>
                    <path className="thread-shadow" d={path} vectorEffect="non-scaling-stroke" />
                    <path className="thread-string" d={path} vectorEffect="non-scaling-stroke" />
                    {traced && <path className="thread-signal" d={path} pathLength="100" vectorEffect="non-scaling-stroke" />}
                  </g>
                );
              })}
            </svg>
            {clues.length === 0 && <div className="board-empty">
              <MapIcon className="board-empty-icon" aria-hidden="true" />
              <h2>{ready ? "No evidence on the board" : "Opening the evidence files…"}</h2>
              {ready && <>
                <p>Examine objects and solve puzzles to collect exhibits.</p>
                <Link href={returnTo} className="small-brass">{lastRoom ? "Return to the investigation" : "Browse Case Files"} <ArrowRight size={15} /></Link>
              </>}
            </div>}
            {clues.map((clue) => {
              const position = points.get(clue.key)!;
              const { kind, Icon } = cardMaterial(clue.id);
              return (
                <button className="board-pin" type="button" key={clue.key} aria-label={clue.title}
                  data-kind={kind} data-highlight={highlight(clue.key)} data-moving={preview?.key === clue.key}
                  style={{ left: `${position.x}%`, top: `${position.y}%` }}
                  onPointerDown={(event) => startDrag(event, clue.key, position)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={(event) => endDrag(event, true)}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setHover(clue.key); }}
                  onPointerLeave={() => setHover(undefined)}
                  onFocus={() => setFocus(clue.key)}
                  onBlur={() => setFocus(undefined)}
                  onClick={(event) => {
                    if (event.detail === 0 || suppressedClick.current !== clue.key) setExamining(clue);
                    suppressedClick.current = null;
                  }}
                  onKeyDown={(event) => moveWithKeys(event, clue.key, position)}>
                  <span className="board-pin-tack" aria-hidden="true" />
                  <span className="evidence-sheet">
                    <span className="evidence-mark" aria-hidden="true"><Icon size={20} strokeWidth={1.6} /><span>{clue.number}</span></span>
                    <span className="evidence-title">{clue.title}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {clues.length > 0 && <p className="board-instructions">Drag pins or use the arrow keys to move them. Open a pin to read its evidence.</p>}
        </div>
        {clues.length > 0 && (
          <aside className="evidence-index" aria-label="Exhibit index">
            <h2>Exhibit index</h2>
            <ul>{clues.map((clue) => (
              <li key={clue.key}>
                <button className="evidence-index-entry" type="button" data-highlight={highlight(clue.key)}
                  onFocus={() => setFocus(clue.key)} onBlur={() => setFocus(undefined)}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setHover(clue.key); }}
                  onPointerLeave={() => setHover(undefined)}
                  onClick={() => setExamining(clue)}>
                  <span className="evidence-index-number" aria-hidden="true">{clue.number}</span>
                  <span>{clue.title}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </li>
            ))}</ul>
          </aside>
        )}
      </div>
      {examining && (
        <Dossier title={examining.title} close={() => setExamining(undefined)}>
          <p>{examining.body}</p>
          {relatedClues.length > 0 && <div className="dossier-connections">
            <h3>Linked exhibits</h3>
            <ul>{relatedClues.map((clue) => <li key={clue.key}>{clue.title}</li>)}</ul>
          </div>}
        </Dossier>
      )}
    </div>
  );
}
