import { FileText } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function Loading() {
  return (
    <main id="main-content" className="route-state" tabIndex={-1}>
      <Card className="route-dossier">
        <p role="status"><FileText size={21} aria-hidden="true" /> Retrieving the case file…</p>
        <div className="route-skeleton" aria-hidden="true"><span /><span /><span /></div>
      </Card>
    </main>
  );
}
