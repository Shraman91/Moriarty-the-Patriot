import { Archive, ArrowUpRight, FileText } from "lucide-react";
import type { PlayableCase } from "@/engine/schema";

export function Inventory({ evidence, collected, onRead }: {
  evidence: PlayableCase["evidence"];
  collected: string[];
  onRead: (id: string) => void;
}) {
  const items = evidence.filter(({ id }) => collected.includes(id));
  return (
    <section className="inventory" aria-label="Evidence inventory">
      <header className="room-panel-head"><h2>Evidence</h2><span>{items.length} collected</span></header>
      {items.length
        ? <ul>{items.map((item) => <li key={item.id}>
          <button type="button" onClick={() => onRead(item.id)}><FileText size={15} aria-hidden="true" /> <span>{item.title}</span><ArrowUpRight size={14} aria-hidden="true" /></button>
        </li>)}</ul>
        : <p className="inventory-empty"><Archive size={17} aria-hidden="true" /> Your evidence tray is empty.</p>}
    </section>
  );
}
