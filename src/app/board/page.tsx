import { PageShell } from "@/components/page-shell";
import { CaseBoard } from "@/components/case-board";
import { loadCaseFiles } from "@/engine/content";

export default async function BoardPage() {
  const files = await loadCaseFiles();
  return <PageShell label="Scotland Yard archives" title="Case Board" wide><CaseBoard files={files} /></PageShell>;
}
