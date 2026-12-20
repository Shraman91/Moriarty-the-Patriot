import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell label="Scotland Yard records" title="File not found">
      <p className="route-explanation">That address doesn’t appear in the registry.</p>
      <Link className="small-brass" href="/cases">Open Case Files</Link>
    </PageShell>
  );
}
