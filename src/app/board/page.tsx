import { PageShell } from "@/components/page-shell";
import { CaseBoard } from "@/components/case-board";
import { loadCaseFiles } from "@/engine/content";

export default async function BoardPage() {
  const files = await loadCaseFiles();
  return <PageShell label="Evidence map" title="Case Board"><CaseBoard files={files} /></PageShell>;
}
