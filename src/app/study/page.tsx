import { PageShell } from "@/components/page-shell";
import { StudyDesk } from "@/components/study-desk";
import study from "../../../content/study.json";

export default function StudyPage() {
  return (
    <PageShell label="Detective's workbench" title="Study" description={study.intro} wide>
      <StudyDesk />
    </PageShell>
  );
}
