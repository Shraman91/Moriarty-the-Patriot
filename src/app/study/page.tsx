import { PageShell } from "@/components/page-shell";
import { StudyDesk } from "@/components/study-desk";

export default function StudyPage() {
  return (
    <PageShell label="Detective's workbench" title="Study">
      <StudyDesk />
    </PageShell>
  );
}
