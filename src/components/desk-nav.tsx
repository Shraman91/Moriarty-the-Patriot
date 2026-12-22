"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AudioToggle } from "./preferences";
import { Fingerprint } from "lucide-react";

const desks = [
  { href: "/cases", label: "Case Files" },
  { href: "/board", label: "Case Board" },
  { href: "/notebook", label: "Notebook" },
  { href: "/progress", label: "Progress" },
  { href: "/study", label: "Study" },
  { href: "/settings", label: "Settings" },
];

export function DeskNav() {
  const pathname = usePathname();

  return (
    <header className="interior-header records-header">
      <Link href="/" className="records-brand" aria-label="Return to the Yard">
        <span><Fingerprint size={18} aria-hidden="true" /></span> Scotland Yard
      </Link>
      <AudioToggle />
      <nav className="records-nav" aria-label="Investigation desks">
        {desks.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={href === pathname ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
