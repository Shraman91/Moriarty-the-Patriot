"use client";

import { hasSolved } from "@/engine/room";
import type { Case } from "@/engine/schema";
import { useGame } from "@/engine/store";
import { Mail, Stamp } from "lucide-react";

export function CallingCardGallery({ files }: { files: Case[] }) {
  const cases = useGame((state) => state.cases);
  const cards = files.flatMap((file) => file.status === "playable"
    ? file.rooms.filter((room) => cases[file.id] && hasSolved(cases[file.id], room.callingCard.puzzle))
      .map(({ callingCard }) => ({ ...callingCard, caseId: file.id, caseTitle: file.title }))
    : []);
  return (
    <section className="gallery calling-gallery">
      <h2>Moriarty’s calling cards</h2>
      {cards.length ? <div className="gallery-cards">{cards.map((card) => (
        <article className="paper-notice calling-gallery-card" key={`${card.caseId}/${card.puzzle}`}>
          <span className="calling-case"><Stamp size={15} aria-hidden="true" />{card.caseTitle}</span>
          <h3>{card.title}</h3><p>{card.message}</p><small>Professor Moriarty</small>
        </article>
      ))}</div> : <p className="gallery-hint"><Mail size={16} aria-hidden="true" /> Decoded letters will be filed here.</p>}
    </section>
  );
}
