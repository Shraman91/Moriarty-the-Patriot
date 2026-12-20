import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AudioToggle } from "./preferences";

export function PageShell({ label, title, children }: Readonly<{ label: string; title: string; children: React.ReactNode }>) {
  return (
    <main className="interior">
      <header className="interior-header">
        <Link href="/" className="back-link"><ArrowLeft size={17} /> Return to the Yard</Link>
        <AudioToggle />
      </header>
      <section className="interior-content">
        <p className="title-kicker"><span /> {label}</p>
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}
