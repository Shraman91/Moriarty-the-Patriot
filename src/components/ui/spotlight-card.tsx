"use client";

import type { ComponentProps, PointerEvent } from "react";
import { Card } from "./card";

type SpotlightCardProps = ComponentProps<typeof Card>;

// React Bits Spotlight Card, adapted for event-driven CSS and reduced motion.
export function SpotlightCard({ className, ...props }: SpotlightCardProps) {
  function illuminate(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    if (document.documentElement.dataset.motion === "reduced") return;
    const card = event.currentTarget;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
  }

  return <Card {...props} className={["spotlight-card", className].filter(Boolean).join(" ")} onPointerMove={illuminate} />;
}
