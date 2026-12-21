import type { Room } from "@/engine/schema";

function sceneArt(scene: Room["scene"]) {
  switch (scene) {
    case "clockworks":
      return (
        <g transform="translate(309 43)">
          <path d="M3 149h182" stroke="#ac8657" strokeWidth="4" />
          {[{ x: 38, y: 95, hand: -20 }, { x: 94, y: 43, hand: 32 }, { x: 149, y: 96, hand: 51 }].map(({ x, y, hand }) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-27 0v48h54V0Z" fill="#37271d" stroke="#92673c" strokeWidth="3" />
              <circle r="27" fill="#b39a6e" stroke="#68482c" strokeWidth="5" />
              <circle r="20" fill="none" stroke="#5d4c36" strokeWidth="2" strokeDasharray="2 8.47" />
              <path d="M0 0v-14m0 14h10" transform={`rotate(${hand})`} fill="none" stroke="#39271c" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M0 30v10" stroke="#aa8753" strokeWidth="2" />
              <circle cy="41" r="4" fill="#aa8753" />
            </g>
          ))}
        </g>
      );
    case "printworks":
      return (
        <g transform="translate(294 43)">
          <path d="M0 17h202m-193 0v128m186-128v128M0 144h202" fill="none" stroke="#967147" strokeWidth="6" />
          <path d="m29 24 125 10-8 101-125-10z" fill="#958668" stroke="#34241e" strokeWidth="3" />
          <path d="m74 28 101-12 14 102-100 14z" fill="#c3af85" stroke="#6e5337" strokeWidth="3" />
          <path d="m93 48 68-9m-65 26 67-9m-65 22 46-6m-44 19 38-5m-37 17 24-3" fill="none" stroke="#594332" strokeWidth="3" />
          <circle cx="163" cy="94" r="11" fill="#743737" stroke="#502b25" strokeWidth="2" />
          <path d="m159 95 4-6 4 4-4 5z" fill="none" stroke="#b67b5e" />
          <path d="M74 30v-11m101 0V8M29 26V15" stroke="#b29160" strokeWidth="4" />
        </g>
      );
    case "registry":
      return (
        <g transform="translate(302 46)">
          <rect width="186" height="143" rx="3" fill="#30291f" stroke="#9a7952" strokeWidth="5" />
          {[12, 54, 96].map(y => [10, 68, 126].map(x => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <rect width="50" height="35" fill="#68513a" stroke="#3f2f25" strokeWidth="2" />
              <rect x="14" y="5" width="22" height="9" fill="#a9946b" />
              <path d="M20 24q5 7 10 0" fill="none" stroke="#bb935c" strokeWidth="3" strokeLinecap="round" />
            </g>
          )))}
        </g>
      );
    case "signal-house":
      return (
        <g transform="translate(307 48)">
          <rect width="176" height="131" rx="4" fill="#283536" stroke="#987553" strokeWidth="5" />
          <circle cx="48" cy="47" r="26" fill="#b4a783" stroke="#61513b" strokeWidth="4" />
          <path d="M30 48a18 18 0 0 1 36 0M48 47l10-12" fill="none" stroke="#514639" strokeWidth="3" />
          <rect x="90" y="20" width="65" height="59" fill="#8c7558" stroke="#564737" strokeWidth="4" />
          <path d="M99 35h46m-45 12h36m-36 12h42M29 96h117" stroke="#554435" strokeWidth="3" />
          <path d="M30 97h116m-105 13h36m28 0h28" stroke="#9f8360" strokeWidth="3" />
          <circle cx="48" cy="47" r="3" fill="#40352e" />
        </g>
      );
    case "tower":
      return (
        <g transform="translate(300 35)">
          <path d="M0 149V37L38 0h115l38 37v112Z" fill="#464e59" stroke="#a48261" strokeWidth="6" />
          <circle cx="142" cy="43" r="18" fill="#b6a990" opacity=".72" />
          <path d="M3 103q61 11 114-4t71 2v40H3Z" fill="#777378" opacity=".65" />
          <path d="M3 139v-19h25v-17l13-8 13 8v22h14V94l12-21 12 21v34h26v-18h20v11h20V99l13-15 14 15v40Z" fill="#302b34" />
          <path d="M96 2v147M2 53h187M2 111h187M-9 151h209" stroke="#6b594e" strokeWidth="5" />
          <path d="M36 119h5m36-8h5m83 7h5" stroke="#c69f66" strokeWidth="3" />
        </g>
      );
    default:
      return null;
  }
}

export function SceneIllustration({ scene, briefing = false }: { scene: Room["scene"]; briefing?: boolean }) {
  const art = sceneArt(scene);
  if (!briefing || !art) return art;
  return <svg viewBox="280 26 236 174" className="briefing-illustration" aria-hidden="true">{art}</svg>;
}
