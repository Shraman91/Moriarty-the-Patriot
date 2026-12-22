"use client";

import Link from "next/link";
import { FileWarning } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function RouteError({ retry }: { retry: () => void }) {
  return (
    <main id="main-content" className="route-state" tabIndex={-1}>
      <Card className="route-dossier">
        <FileWarning size={24} aria-hidden="true" className="route-icon" />
        <h1>This file couldn’t be opened</h1>
        <p>Try opening it again or return to the Yard.</p>
        <div className="object-index">
          <button className="small-brass" type="button" onClick={retry}>Try again</button>
          <Link className="small-brass" href="/">Return to the Yard</Link>
        </div>
      </Card>
    </main>
  );
}
