import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AudioToggle } from "./preferences";

export function PageShell({ label, title, children, wide = false }: Readonly<{
  label: string;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}>) {
  return (
    <main className="interior" id="main-content" tabIndex={-1}>
      <header className="interior-header">
        <Link href="/" className="back-link"><ArrowLeft size={17} /> Return to the Yard</Link>
        <AudioToggle />
      </header>
      <section className={wide ? "interior-content interior-content--wide" : "interior-content"}>
        <p className="title-kicker"><span /> {label}</p>
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}
