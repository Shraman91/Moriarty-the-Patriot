import { PageShell } from "@/components/page-shell";
import { CaseBoard } from "@/components/case-board";
import { loadCaseFiles } from "@/engine/content";

export default async function BoardPage() {
  const files = (await loadCaseFiles()).flatMap((file) => {
    if (file.status !== "playable") return [];
    const { id, number, title, location, evidence } = file;
    return [{ id, number, title, location, evidence }];
  });
  return (
    <PageShell className="board-page" label="Scotland Yard archives" title="Case Board" wide
      description="Read the exhibits you’ve collected and trace the threads that connect them.">
      <CaseBoard files={files} />
    </PageShell>
  );
}
