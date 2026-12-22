import Link from "next/link";
import { ArrowDownRight, BookOpen, ChevronRight, Files, Fingerprint, FlaskConical, Network, Settings } from "lucide-react";
import { LondonScene } from "@/components/london-scene";
import { AudioToggle, ContinueInvestigation } from "@/components/preferences";
import { loadCaseFiles } from "@/engine/content";

const menu = [
  { label: "Case Files", href: "/cases", icon: Files },
  { label: "Case Board", href: "/board", icon: Network },
  { label: "Study", href: "/study", icon: BookOpen },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default async function Home() {
  const firstCase = (await loadCaseFiles()).find((file) => file.status === "playable");
  const start = firstCase ? `/play/${firstCase.id}/${firstCase.rooms[0].id}` : "/cases";
  return (
    <main className="menu-screen" id="main-content" tabIndex={-1}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" precedence="landing" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" />
      <LondonScene />
      <div className="menu-shade" />
      <div className="menu-frame" aria-hidden="true"><i /><i /><i /><i /></div>
      <header className="menu-header">
        <Link href="/" className="wordmark"><span className="crest"><Fingerprint size={19} /></span><span>THE YARD<small>INVESTIGATION BUREAU</small></span></Link>
        <AudioToggle />
      </header>
      <div className="menu-body">
        <div className="menu-content">
          <div className="title-kicker"><span /> AN INTERACTIVE CODING MYSTERY</div>
          <h1 className="game-title"><span>Moriarty</span> <em>the Patriot</em></h1>
          <p className="tagline">Every lock is a lesson. Every lesson is a clue.</p>
          <nav className="menu-actions" aria-label="Investigation menu">
            <Link href={start} className="brass-primary">
              <Fingerprint size={20} /><span>New Investigation</span><ChevronRight size={18} />
            </Link>
            <ContinueInvestigation />
            <div className="secondary-menu">
              {menu.map(({ label, href, icon: Icon }) => (
                <Link href={href} key={href}><Icon size={16} /><span>{label}</span></Link>
              ))}
            </div>
          </nav>
        </div>
      </div>
      <footer className="menu-footer">
        <span><FlaskConical size={15} /> A DETECTIVE GAME FOR CURIOUS CODERS</span>
        <span className="location"><ArrowDownRight size={15} /> LONDON, 1891</span>
      </footer>
    </main>
  );
}
