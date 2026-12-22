import { PageShell } from "@/components/page-shell";
import { Notebook } from "@/components/room/notebook";
import { loadCaseFiles } from "@/engine/content";

export default async function NotebookPage() {
  const files = await loadCaseFiles();
  return <PageShell label="Private case notes" title="Detective’s Notebook" wide><Notebook files={files} /></PageShell>;
}
