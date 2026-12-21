import type { Metadata } from "next";
import { Preferences } from "@/components/preferences";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moriarty the Patriot",
  description: "A London detective story told through the locks you learn to open with code.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* The system font stack also works when these web fonts are unavailable. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=JetBrains+Mono&family=Manrope:wght@400..800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Special+Elite&display=swap" />
      </head>
      <body>
        <Preferences />
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
