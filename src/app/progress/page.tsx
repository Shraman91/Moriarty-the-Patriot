import { PageShell } from "@/components/page-shell";
import { ProgressMap } from "@/components/progress-map";
import { loadCaseFiles } from "@/engine/content";
import { practiceSchema } from "@/engine/practice";
import practice from "../../../content/practice.json";

export default async function ProgressPage() {
  const files = await loadCaseFiles();
  return <PageShell label="Investigation record" title="Progress" description="Track your rank, revisit a clue, or open today’s case." wide><ProgressMap files={files} practice={practiceSchema.parse(practice)} /></PageShell>;
}
