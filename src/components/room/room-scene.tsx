import { useId } from "react";
import { Check, LockKeyhole, Search } from "lucide-react";
import type { Room } from "@/engine/schema";
import { DoorTransition } from "./door-transition";
import { SceneIllustration } from "./scene-illustration";

const shades: Record<Room["scene"], string> = {
  "counting-house": "#453528", study: "#334238", cellar: "#34404a",
  archive: "#40383e", workshop: "#4a362a", office: "#3a3e48", observatory: "#2b3b49",
  clockworks: "#4d3931", printworks: "#44352e", registry: "#424237",
  "signal-house": "#334747", tower: "#30374b",
};

const spines = ["#794f3c", "#7a6948", "#435960", "#684749", "#93815a", "#455b50"];

export type HotspotState = "open" | "locked" | "solved";

const hotspotIcons = { open: Search, locked: LockKeyhole, solved: Check };
const hotspotLabels = { open: "Ready to examine", locked: "Locked", solved: "Solved" };

export function RoomScene({ scene, hotspots, states, inspect }: {
  scene: Room["scene"];
  hotspots: Room["hotspots"];
  states: Record<string, HotspotState>;
  inspect: (puzzle: string) => void;
}) {
  const id = useId();
  return (
    <div className="room-stage">
      <svg aria-hidden="true" viewBox="0 0 1000 550" preserveAspectRatio="none">
        <defs>
          <pattern id={`${id}-wall`} width="34" height="44" patternUnits="userSpaceOnUse">
            <path d="M0 0v44m17-34q-13 12 0 24 13-12 0-24Z" fill="none" stroke="#bc9f73" strokeOpacity=".15" />
          </pattern>
          <linearGradient id={`${id}-wood`} x2="0" y2="1">
            <stop stopColor="#60402b" /><stop offset="1" stopColor="#261a15" />
          </linearGradient>
          <radialGradient id={`${id}-flame`}>
            <stop stopColor="#ffd692" stopOpacity=".72" /><stop offset="1" stopColor="#d58e42" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-shade`}>
            <stop offset=".3" stopColor="#140e0b" stopOpacity="0" /><stop offset="1" stopColor="#100b0a" stopOpacity=".75" />
          </radialGradient>
        </defs>
        <path fill={shades[scene]} d="M0 0h1000v550H0z" />
        <path fill={`url(#${id}-wall)`} d="M0 0h1000v425H0z" />
        <path fill="#251b18" d="M0 426h1000v124H0z" />
        <path fill="#30231b" d="M0 387h1000v47H0z" stroke="#805d38" strokeWidth="3" />
        <path d="M0 484h1000M0 520h1000M150 434 40 550m258-116-55 116m212-116-11 116m167-116 38 116m112-116 92 116m45-116 102 78" fill="none" stroke="#7f5c44" strokeOpacity=".36" strokeWidth="2" />
        <path d="M45 45h205v351H45z" fill={`url(#${id}-wood)`} stroke="#967046" strokeWidth="5" />
        <path d="M61 70h173v304H61z" fill="#211814" stroke="#593723" strokeWidth="5" />
        {[100, 183, 264].map((row, index) => (
          <g key={row}>
            {Array.from({ length: 10 }, (_, column) => {
              const height = 32 + ((index * 11 + column * 17) % 27);
              return <rect key={column} x={67 + column * 16} y={row + 51 - height} width="13" height={height} rx="1" fill={spines[(index * 3 + column) % spines.length]} stroke="#161410" />;
            })}
            <path fill="#664831" d={`M58 ${row + 51}h180v8H58z`} />
          </g>
        ))}
        <SceneIllustration scene={scene} />
        <path d="M305 221h184v186H305z" fill="#594c43" stroke="#a88359" strokeWidth="5" />
        <path d="M331 398v-80a66 66 0 0 1 132 0v80z" fill="#171415" stroke="#392a24" strokeWidth="6" />
        <path d="M291 210h212v23H291z" fill="#6d4c36" stroke="#a47850" strokeWidth="3" />
        <ellipse cx="393" cy="365" rx="144" ry="123" fill={`url(#${id}-flame)`} className="lamp-halo" />
        <path d="M361 386q-15-18 2-37 1 20 11 19 1-21 16-42-2 24 11 28 6-13 14-16 0 12 11 25 5 12-5 23z" fill="#d39450" />
        <path d="M376 386q-9-18 6-28 0 13 7 13 2-17 9-25 7 14 10 28 3-3 6-8 8 9 3 20z" fill="#ffda98" />
        <rect x="540" y="51" width="190" height="118" rx="1" fill="#27362e" stroke="#8c633d" strokeWidth="11" />
        <path d="M560 86h67m-67 21h110m-103 22h44m25 0 20 9 47-38m-40-17h39" stroke="#c1b895" strokeOpacity=".36" strokeWidth="2" fill="none" />
        <rect x="810" y="79" width="137" height="335" fill="#473226" stroke="#917151" strokeWidth="10" />
        <path d="M827 98h103v122H827zm0 145h103v150H827z" fill={`url(#${id}-wood)`} stroke="#6a4932" strokeWidth="4" />
        <circle cx="917" cy="254" r="8" fill="#bd9454" />
        <path d="M584 261h160v143H584z" fill="#303734" stroke="#898376" strokeWidth="5" />
        <path d="M593 271h141v122H593z" fill="#414b4b" stroke="#696b63" strokeWidth="2" />
        <circle cx="659" cy="334" r="21" fill="#252b2a" stroke="#b39764" strokeWidth="3" />
        <path d="M659 319v29m-15-15h30" stroke="#bcaa83" strokeWidth="2" />
        <ellipse cx="771" cy="126" rx="27" ry="42" fill="#896b52" stroke="#bc9755" strokeWidth="5" />
        <path d="M753 153q-1-15 12-20l-1-9q-6-3-3-13 5-11 13-7 7 3 7 15l-5 15q15 6 15 19z" fill="#322423" />
        <path d="M191 449h361l-8 25H205zM212 474h327v62h-25v-45H238v45h-26z" fill={`url(#${id}-wood)`} stroke="#987348" strokeWidth="4" />
        <path d="m213 449 29-54h257l53 54z" fill="#69432c" stroke="#8e6941" strokeWidth="4" />
        <path d="m318 435 8-26h79l-7 26z" fill="#d5be94" stroke="#644c34" strokeWidth="2" />
        <path d="m336 418 51 0m-53 7 42 0" stroke="#795f42" strokeWidth="1.5" />
        <circle cx="469" cy="404" r="24" fill="#58655e" stroke="#b78c51" strokeWidth="3" />
        <path d="M457 382q15 21 9 46m26-21q-26-2-46-10m24 31v11m-14 0h29" fill="none" stroke="#b8a371" strokeWidth="2.5" />
        <path d="M108 447h62v48h-62z" fill="#523323" stroke="#926b47" strokeWidth="3" />
        <path d="M144 450q10-5 11-28l-11-23-24 11q15 16 25 17" fill="#bc8f4b" stroke="#563b26" strokeWidth="3" />
        <path fill={`url(#${id}-shade)`} d="M0 0h1000v550H0z" />
      </svg>
      {hotspots.map((spot) => {
        const state = states[spot.puzzle] ?? "open";
        const Icon = hotspotIcons[state];
        const hintId = `hotspot-state-${spot.id}`;
        return (
          <button key={spot.id} className="hotspot" data-state={state} type="button" onClick={() => inspect(spot.puzzle)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }} aria-label={`Examine ${spot.label}`} aria-describedby={hintId}>
            <Icon size={18} aria-hidden="true" />
            <span className="sr-only" id={hintId}>{hotspotLabels[state]}</span>
            <span className="hotspot-label" aria-hidden="true">{spot.label}<small>{hotspotLabels[state]}</small></span>
          </button>
        );
      })}
      <DoorTransition />
    </div>
  );
}
