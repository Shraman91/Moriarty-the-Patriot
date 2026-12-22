import type { CSSProperties } from "react";
import { Check, LockKeyhole } from "lucide-react";
import type { Room } from "@/engine/schema";
import { DoorTransition } from "./door-transition";
import { RoomArtwork } from "./room-artwork";

export type HotspotState = "open" | "locked" | "solved";

const hotspotLabels = { open: "Ready to examine", locked: "Locked", solved: "Solved" };
const dust = Array.from({ length: 14 }, (_, index) => ({
  x: 29 + ((index * 31) % 46), y: 18 + ((index * 23) % 64), delay: index * -.68, duration: 9 + index % 7,
}));

export function RoomScene({ scene, hotspots, states, active, point, focus, inspect }: {
  scene: Room["scene"];
  hotspots: Room["hotspots"];
  states: Record<string, HotspotState>;
  active?: string;
  point: (puzzle?: string) => void;
  focus: (puzzle?: string) => void;
  inspect: (puzzle: string) => void;
}) {
  const viewed = hotspots.find(({ puzzle }) => puzzle === active);
  const light = viewed ? {
    "--hotspot-x": `${viewed.x}%`, "--hotspot-y": `${viewed.y}%`,
  } as CSSProperties : undefined;

  return (
    <div className="room-stage" data-active={Boolean(viewed)} style={light}>
      <RoomArtwork scene={scene} />
      <div className="room-dust" aria-hidden="true">
        {dust.map(({ x, y, delay, duration }) => (
          <span key={x} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }} />
        ))}
      </div>
      {hotspots.map((spot, index) => {
        const state = states[spot.puzzle] ?? "open";
        const hintId = `hotspot-state-${spot.id}`;
        return (
          <button key={spot.id} className="hotspot" data-state={state} data-active={active === spot.puzzle}
            data-edge={spot.x > 78 ? "right" : spot.x < 21 ? "left" : undefined}
            type="button" onClick={() => inspect(spot.puzzle)} onPointerEnter={() => point(spot.puzzle)}
            onPointerLeave={() => point()} onFocus={() => focus(spot.puzzle)} onBlur={() => focus()}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }} aria-label={`Examine ${spot.label}`} aria-describedby={hintId}>
            {state === "locked" ? <LockKeyhole size={15} aria-hidden="true" /> : state === "solved"
              ? <Check size={17} aria-hidden="true" /> : <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
            <span className="sr-only" id={hintId}>{hotspotLabels[state]}</span>
            <span className="hotspot-label" aria-hidden="true">{spot.label}<small>{hotspotLabels[state]}</small></span>
          </button>
        );
      })}
      <DoorTransition />
    </div>
  );
}
