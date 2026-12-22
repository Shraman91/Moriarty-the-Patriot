"use client";

import { ArrowUpRight, Check, FolderOpen, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { PlayableCase, Room } from "@/engine/schema";
import { caseFinished, emptyProgress, hasSolved, roomOpen } from "@/engine/room";
import { useGame } from "@/engine/store";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { CasePlate } from "./case-plate";

export type CaseIndexEntry = Pick<PlayableCase, "id" | "number" | "title" | "location" | "introduction" | "accusation"> & {
  curriculum: string[];
  rooms: Pick<Room, "id" | "lock" | "title">[];
  endings?: Pick<NonNullable<PlayableCase["endings"]>[number], "id">[];
};

const filters = [
  { id: "all", title: "All cases" },
  { id: "active", title: "In progress" },
  { id: "closed", title: "Closed" },
] as const;

type CaseFilter = typeof filters[number]["id"];

export function CaseFiles({ files }: { files: CaseIndexEntry[] }) {
  const [filter, setFilter] = useState<CaseFilter>("all");
  const cases = useGame((state) => state.cases);
  const briefed = useGame((state) => state.briefed);
  const endings = useGame((state) => state.endings);
  const last = useGame((state) => state.lastRoom);

  const entries = files.map((file) => {
    const progress = cases[file.id] ?? emptyProgress;
    const closed = caseFinished(file, progress, endings[file.id]);
    const active = !closed && (briefed.includes(file.id) || last?.caseId === file.id || Object.keys(progress.solved).length > 0);
    const visited = last?.caseId === file.id ? file.rooms.find((room) => room.id === last.roomId && roomOpen(file, room.id, progress)) : undefined;
    const currentRoom = active ? visited ?? file.rooms.findLast((room) => roomOpen(file, room.id, progress)) : undefined;
    return { file, closed, active, currentRoom, locksSolved: file.rooms.filter((room) => hasSolved(progress, room.lock)).length };
  });
  const activeCount = entries.filter(({ active }) => active).length;
  const closedCount = entries.filter(({ closed }) => closed).length;
  const counts = { all: entries.length, active: activeCount, closed: closedCount };
  const featured = entries.find(({ file, active }) => active && file.id === last?.caseId)
    ?? entries.find(({ active }) => active) ?? entries[0];
  const visible = filter === "all" ? (featured ? [featured, ...entries.filter((entry) => entry !== featured)] : [])
    : entries.filter((entry) => filter === "active" ? entry.active : entry.closed);

  return (
    <>
      <div className="cases-controls">
        <div className="cases-filter" role="group" aria-label="Filter case files">
          {filters.map(({ id, title }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {title}<span aria-hidden="true">{counts[id]}</span>
            </button>
          ))}
        </div>
        <span className="cases-count" role="status">{visible.length} {visible.length === 1 ? "case" : "cases"} filed</span>
      </div>

      {visible.length ? <section className="case-files-grid" aria-label="Open investigations">
        {visible.map(({ file, closed, active, currentRoom, locksSolved }) => {
          const titleId = `${file.id}-index-title`;
          const spotlight = filter === "all" && featured?.file.id === file.id;
          return (
            <SpotlightCard className={`case-file ${spotlight ? "case-file--feature" : ""}`} data-case={file.id} key={file.id}>
              <Link className="case-file-link" aria-labelledby={titleId} href={`/play/${file.id}/${currentRoom?.id ?? file.rooms[0].id}`}>
                <div className="case-cover"><CasePlate caseId={file.id} /></div>
                <div className="case-file-copy">
                  <div className="case-file-meta">
                    <span>Case {String(file.number).padStart(2, "0")}</span>
                    <span className="case-district"><MapPin size={13} aria-hidden="true" /> {file.location}</span>
                  </div>
                  <h2 id={titleId}>{file.title}</h2>
                  <p className="case-file-intro">{file.introduction}</p>
                  <ul className="case-concepts" aria-label="Programming concepts">{file.curriculum.map((concept) => <li key={concept}>{concept}</li>)}</ul>
                  <div className="case-file-footer">
                    <span className="case-file-action">{closed ? "Reopen file" : active ? "Resume case" : "Open case"}<ArrowUpRight size={17} aria-hidden="true" /></span>
                    {closed ? <span className="case-file-status"><Check size={14} aria-hidden="true" />Closed</span> : (
                      <span className="case-file-status" title={currentRoom?.title}>{active ? `${locksSolved}/${file.rooms.length} locks solved` : `${file.rooms.length} rooms`}</span>
                    )}
                  </div>
                </div>
              </Link>
            </SpotlightCard>
          );
        })}
      </section> : (
        <section className="cases-empty" aria-label="No matching cases">
          <FolderOpen size={27} aria-hidden="true" />
          <p>{filter === "active" ? "Open a case file to begin an investigation." : filter === "closed" ? "Solve the final accusation to close a case." : "No investigation files are available."}</p>
          {filter !== "all" && <button type="button" className="small-brass" onClick={() => setFilter("all")}>Show all cases</button>}
        </section>
      )}
    </>
  );
}
