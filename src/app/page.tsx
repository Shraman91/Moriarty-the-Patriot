import Link from "next/link";
import { ArrowRight, ArrowUpRight, Files, Fingerprint, FlaskConical, MapPin, Network, Settings } from "lucide-react";
import { LondonScene } from "@/components/london-scene";
import { AudioToggle, ContinueInvestigation } from "@/components/preferences";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { loadCaseFiles } from "@/engine/content";

export default async function Home() {
  const cases = (await loadCaseFiles()).filter((file) => file.status === "playable");
  const firstCase = cases[0];
  const start = firstCase ? `/play/${firstCase.id}/${firstCase.rooms[0].id}` : "/cases";
  const menu = [
    { label: "Case Files", href: "/cases", icon: Files, description: cases.length ? `${cases.length} London investigations` : "Browse investigations" },
    { label: "Case Board", href: "/board", icon: Network, description: "Pin and connect evidence" },
    { label: "Study", href: "/study", icon: FlaskConical, description: "Practice Python and JavaScript" },
  ];

  return (
    <main className="menu-screen" id="main-content" tabIndex={-1}>
      <header className="menu-header">
        <Link href="/" className="wordmark">
          <span className="crest"><Fingerprint size={22} aria-hidden="true" /></span>
          <span>Scotland Yard<small>INVESTIGATION BUREAU</small></span>
        </Link>
        <div className="menu-settings">
          <Link href="/settings" className="menu-settings-link"><Settings size={17} aria-hidden="true" /><span>Settings</span></Link>
          <AudioToggle />
        </div>
      </header>
      <section className="menu-body" aria-labelledby="game-title">
        <div className="menu-content">
          <p className="menu-kicker"><i className="signal-dot" aria-hidden="true" /> An interactive coding mystery</p>
          <h1 className="game-title" id="game-title"><span>Moriarty</span> <em>the Patriot</em></h1>
          <p className="tagline">Every lock is a lesson. Every lesson is a clue.</p>
          <div className="menu-actions">
            <Link href={start} className="brass-primary">
              <span>New Investigation</span><ArrowRight size={19} aria-hidden="true" />
            </Link>
            <ContinueInvestigation />
          </div>
        </div>
        <figure className="menu-picture">
          <div className="menu-picture-frame">
            <LondonScene />
            <div className="menu-picture-corners" aria-hidden="true" />
          </div>
          <figcaption><MapPin size={13} aria-hidden="true" /> Aldgate, London <span>1891</span></figcaption>
        </figure>
      </section>
      <nav className="secondary-menu" aria-label="Investigation tools">
        {menu.map(({ label, href, icon: Icon, description }) => (
          <Link href={href} key={href} aria-label={label} className="menu-tile">
            <SpotlightCard>
              <span className="menu-tile-icon"><Icon size={20} aria-hidden="true" /></span>
              <CardHeader>
                <CardTitle>{label}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <ArrowUpRight size={17} className="menu-tile-arrow" aria-hidden="true" />
            </SpotlightCard>
          </Link>
        ))}
      </nav>
    </main>
  );
}
