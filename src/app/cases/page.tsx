import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { loadCaseFiles } from "@/engine/content";

export default async function CasesPage() {
  const files = await loadCaseFiles();
  return (
    <PageShell label="Scotland Yard records" title="Case Files">
      <nav className="object-index case-file-links" aria-label="Case tools">
        <Link className="small-brass" href="/board">Case Board</Link>
        <Link className="small-brass" href="/notebook">Notebook</Link>
        <Link className="small-brass" href="/progress">Progress and Daily Case</Link>
      </nav>
      <div className="case-files-grid">
        {files.map((file) => (
          <article className="paper-notice" key={file.id}>
            <small>{file.location}</small>
            <h2>{file.title}</h2>
            <p>{file.introduction}</p>
            {file.status === "playable"
              ? <Link className="underline underline-offset-4" href={`/play/${file.id}/${file.rooms[0].id}`}>Open case</Link>
              : <p><small>Investigation pending</small></p>}
          </article>
        ))}
      </div>
    </PageShell>
  );
}
