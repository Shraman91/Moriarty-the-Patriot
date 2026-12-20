"use client";

import { useRef, useState } from "react";
import { FileText, Pin } from "lucide-react";
import type { Case, PlayableCase } from "@/engine/schema";
import { useGame } from "@/engine/store";
import { Dossier } from "./room/dossier";

const limit = (number: number, min: number, max: number) => Math.min(max, Math.max(min, number));
type Position = { x: number; y: number };
type Card = PlayableCase["evidence"][number] & { key: string; caseId: string };
type Drag = { key: string; pointer: number; x: number; y: number; position: Position; offset: Position; moved: boolean };

export function CaseBoard({ files }: { files: Case[] }) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const positions = useGame((state) => state.pins);
  const progress = useGame((state) => state.cases);
  const movePin = useGame((state) => state.movePin);
  const [preview, setPreview] = useState<{ key: string; position: Position }>();
  const [examining, setExamining] = useState<Card>();

  const clues: Card[] = files.flatMap((file) => file.status === "playable"
    ? file.evidence.filter(({ id }) => progress[file.id]?.evidence.includes(id))
        .map((clue) => ({ ...clue, key: `${file.id}/${clue.id}`, caseId: file.id }))
    : []);
  const rows = Math.max(2, Math.ceil(clues.length / 3));
  const points = new Map(clues.map(({ key }, index) => [
    key, preview?.key === key ? preview.position : positions[key] ?? { x: 17 + index % 3 * 33, y: (Math.floor(index / 3) + 0.5) * 100 / rows },
  ]));
  const edges = new Map<string, [Position, Position]>();
  for (const clue of clues) {
    for (const id of clue.links) {
      const destination = `${clue.caseId}/${id}`;
      const from = points.get(clue.key);
      const to = points.get(destination);
      if (from && to) edges.set([clue.key, destination].sort().join("|"), [from, to]);
    }
  }

  return (
    <>
      <p className="board-instructions">Move the pins by dragging or by using the arrow keys. Open a pin to read its evidence.</p>
      <div className="case-board" ref={board} style={{ minHeight: rows * 110 }}>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          {Array.from(edges, ([key, [from, to]]) => (
            <line key={key} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#bd6763" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {clues.length === 0 && <p>Collected evidence will appear here.</p>}
        {clues.map((clue) => {
          const position = points.get(clue.key) ?? { x: 50, y: 50 };
          return <button className="board-pin" type="button" key={clue.key} style={{ left: `${position.x}%`, top: `${position.y}%` }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              const bounds = board.current?.getBoundingClientRect();
              if (!bounds) return;
              drag.current = {
                key: clue.key, pointer: event.pointerId, x: event.clientX, y: event.clientY, position, moved: false,
                offset: { x: position.x - (event.clientX - bounds.left) * 100 / bounds.width, y: position.y - (event.clientY - bounds.top) * 100 / bounds.height },
              };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const state = drag.current;
              const bounds = board.current?.getBoundingClientRect();
              if (!bounds || !state || state.pointer !== event.pointerId || state.key !== clue.key) return;
              if (!state.moved && Math.hypot(event.clientX - state.x, event.clientY - state.y) < 5) return;
              state.moved = true;
              state.position = {
                x: limit((event.clientX - bounds.left) * 100 / bounds.width + state.offset.x, 16, 84),
                y: limit((event.clientY - bounds.top) * 100 / bounds.height + state.offset.y, 8, 92),
              };
              setPreview({ key: clue.key, position: state.position });
            }}
            onPointerUp={() => {
              if (drag.current?.key === clue.key && drag.current.moved) movePin(clue.key, drag.current.position);
              setPreview(undefined);
            }}
            onPointerCancel={() => { drag.current = null; setPreview(undefined); }}
            onClick={() => { if (!drag.current?.moved) setExamining(clue); drag.current = null; }}
            onKeyDown={(event) => {
              if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              movePin(clue.key, {
                x: limit(position.x + (event.key === "ArrowRight" ? 3 : event.key === "ArrowLeft" ? -3 : 0), 16, 84),
                y: limit(position.y + (event.key === "ArrowDown" ? 3 : event.key === "ArrowUp" ? -3 : 0), 8, 92),
              });
            }}>
            <Pin size={15} className="pin-tack" /><FileText size={18} /><span>{clue.title}</span>
          </button>;
        })}
      </div>
      {examining && <Dossier title={examining.title} close={() => setExamining(undefined)}><p>{examining.body}</p></Dossier>}
    </>
  );
}
