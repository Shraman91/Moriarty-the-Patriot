import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronDown, Network, Radar } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { loadCaseFiles } from "@/engine/content";

export default async function CasesPage() {
  const files = await loadCaseFiles();
  const playable = files.filter((file) => file.status === "playable");
  const drafts = files.filter((file) => file.status === "draft");
  return (
    <PageShell label="Scotland Yard records" title="Case Files" wide>
      <nav className="object-index case-file-links" aria-label="Case tools">
        <Link className="small-brass" href="/board"><Network size={16} /> Case Board</Link>
        <Link className="small-brass" href="/notebook"><BookOpen size={16} /> Notebook</Link>
        <Link className="small-brass" href="/progress"><Radar size={16} /> Progress and Daily Case</Link>
      </nav>
      <section className="case-files-grid" aria-label="Open investigations">
        {playable.map((file) => (
          <article className="case-file" key={file.id}>
            <Link href={`/play/${file.id}/${file.rooms[0].id}`}>
              <p className="case-file-meta">Case {String(file.number).padStart(2, "0")} <span>{file.location}</span></p>
              <h2>{file.title}</h2>
              <p className="case-file-intro">{file.introduction}</p>
              <span className="case-file-action">Open case <ArrowUpRight size={18} /></span>
            </Link>
          </article>
        ))}
      </section>
      {drafts.length > 0 && <section className="case-file-drafts">
        <h2>Investigations in preparation</h2>
        <ul>{drafts.map((file) => (
          <li key={file.id}>
            <details>
              <summary>
                <span className="case-file-meta">Case {String(file.number).padStart(2, "0")}</span>
                <span>{file.title}</span>
                <span className="case-draft-location">{file.location}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <p>{file.introduction}</p>
            </details>
          </li>
        ))}</ul>
      </section>}
    </PageShell>
  );
}
