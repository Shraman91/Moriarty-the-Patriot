"use client";

import Link from "next/link";

export default function RouteError({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" className="route-state" tabIndex={-1}>
      <h1>This file couldn’t be opened</h1>
      <p>Try opening it again or return to the Yard.</p>
      <div className="object-index">
        <button className="small-brass" type="button" onClick={reset}>Try again</button>
        <Link className="small-brass" href="/">Return to the Yard</Link>
      </div>
    </main>
  );
}
