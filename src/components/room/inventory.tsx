import { Archive, FileText } from "lucide-react";
import type { PlayableCase } from "@/engine/schema";

export function Inventory({ evidence, collected, onRead }: {
  evidence: PlayableCase["evidence"];
  collected: string[];
  onRead: (id: string) => void;
}) {
  const items = evidence.filter(({ id }) => collected.includes(id));
  return (
    <section className="inventory" aria-label="Evidence inventory">
      <h2><Archive size={17} /> Evidence <small>{items.length}</small></h2>
      {items.length
        ? <ul>{items.map((item) => <li key={item.id}><button type="button" onClick={() => onRead(item.id)}><FileText size={16} /> {item.title}</button></li>)}</ul>
        : <p>Your evidence tray is empty.</p>}
    </section>
  );
}
