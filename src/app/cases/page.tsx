import { ChevronDown } from "lucide-react";
import { CaseFiles, type CaseIndexEntry } from "@/components/case-files";
import { PageShell } from "@/components/page-shell";
import { loadCaseFiles } from "@/engine/content";

export default async function CasesPage() {
  const files = await loadCaseFiles();
  const playable = files.flatMap<CaseIndexEntry>((file) => file.status === "playable" ? [{
    id: file.id, title: file.title, number: file.number, location: file.location,
    introduction: file.introduction, accusation: file.accusation,
    rooms: file.rooms.map(({ id, lock, title }) => ({ id, lock, title })),
    endings: file.endings?.map(({ id }) => ({ id })),
    curriculum: file.curriculum.map(({ title }) => title),
  }] : []);
  const drafts = files.filter((file) => file.status === "draft");
  return (
    <PageShell label="Investigation register" title="Case Files" description="Open a case or pick up where you left off." className="case-files-page" wide>
      <CaseFiles files={playable} />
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
