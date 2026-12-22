import { useId } from "react";

const districts = [
  { name: "Bloomsbury", x: 343, y: 152 },
  { name: "Aldgate", x: 660, y: 213 },
  { name: "Clerkenwell", x: 506, y: 101 },
  { name: "Southwark", x: 497, y: 444 },
  { name: "Westminster", x: 161, y: 316 },
  { name: "Limehouse", x: 768, y: 253 },
  { name: "Tower Hill", x: 631, y: 256 },
];

const river = "M-24 385c83 49 158 56 230 7s105-120 183-101c70 17 90 96 164 90s66-100 137-106c64-5 121 65 234 26";

export function CaseBoardAtlas({ district }: { district?: string }) {
  const grid = useId();
  const hatch = useId();
  return (
    <svg className="board-atlas" viewBox="0 0 900 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={grid} width="54" height="54" patternUnits="userSpaceOnUse">
          <path d="M54 0H0v54" fill="none" stroke="#c6bca2" strokeOpacity=".14" />
          <path d="M0 8V0h8" fill="none" stroke="#d8c294" strokeOpacity=".3" />
        </pattern>
        <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="m0 6 6-6m-2 8 4-4m-10 0 4-4" stroke="#849d8b" strokeOpacity=".32" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="900" height="540" fill={`url(#${grid})`} />
      <g className="atlas-parks" fill={`url(#${hatch})`}>
        <path d="m26 104 120-57 26 20 5 47-57 37-54-4zm201 144 35-46 44 7 18 31-34 30-48 9zm549 165 66-20 46 30-10 63-75 14-36-36z" />
      </g>
      <path className="atlas-blocks" d="M45 167l42-13 8 16-36 22zm16 35 38-23 20 10-3 21-47 9zm67-40 49-29 23 21-57 24zm24 35 48-28 18 13-7 12-47 11zm46-83 66-34 14 23-59 33zm31 53 46-20 29 28-42 10zm59-59 28-9 17 24-20 13zm-7 86 38-14 27 16-3 18-44 3zm47-57 31-13 30 20-36 22zm60-58 39-12 17 29-44 13zm25 42 40-24 27 12-31 33zm42 48 36-26 25 15-13 20-38 4zm49-65 25-13 32 19-26 25zm43 48 38-18 38 12-10 32-42-4zm26-47 35-20 9 22-27 12zm59 43 31-7 14 20-34 9zm1 34 50-11 26 21-57 12zm65-55 50-27 12 27-49 13zm24 52 36-21 17 16-10 25-23 3zm52 16 41-12 15 13-21 32-28-5zm-128 35 27-18 25 22-22 30-31-10zm-75 8 30-7 5 32-40-7zm-79-20 42-18 15 22-29 21zm-109-9 30-13 15 19-10 20-35 5zm-43 23 15 17-25 33-33-6 16-32zm-169 38 30-14 13 25-33 25zm-72 49 28-17 15 29-43 19zm196 91 45-18 28 20-39 24zm62-36 39-11 28 19-45 20zm43 55 38-29 26 13-16 31zm80-42 28-12 35 21-17 27-42-6zm76 12 52-16 20 18-41 31zm92-41 38-20 22 17-17 22-38-2zm24 66 47-18 28 18-15 22-38-2zm109-41 32-14 19 24-26 22z" />
      <g className="atlas-land" fill="none" stroke="currentColor">
        <path d="M44 133 165 57 279 38 411 58 532 29 721 73 830 55M11 226l162-53 113-9 129 39 130-61 153 12 189-24M24 329l150-73 122-25 131 9 107 32 117-12 144-72 99-15M22 446l124-105 119-55 83 7m240 24 108 34 143-4 61-32M102 512l110-87 84-27 99 20 107 50 159-8 149-32" />
        <path d="m90 13 36 88 15 74-14 99-43 105-14 110M181 0l18 89 65 80 24 59-48 75-25 118-31 119M312 0l-27 75 31 67 59 52 39 43m-44 89-73 81-17 133M414 0l21 83-15 89 40 62m-35 150 29 77 1 79M542 0l-19 78 16 66 96 45 20 72-22 81 24 120-37 78M693 0l-24 64 31 95 1 72 77 83 18 101 3 125M809 0l-27 69 8 74 30 55 44 64 24 171" />
        <path d="m82 146 80-52 64-18m-62 98 26-26 40-15m-45 77 67-18 82 8 33 18m-207 40 62-21 43-5m-145 81 83-24 47-22m75-172 74 9 83-24 62 4 54 29m-77 71 49-15 41-8 40 19m-65-147 54 13 39 39 29 61m-294 284 55 20 69 29m29-56 71-22 75 4 85 33m-274 58 84-32 85-11 83-29m-7-39 88 7" />
      </g>
      <path className="atlas-water-edge" d={river} fill="none" />
      <path className="atlas-river" d={river} fill="none" />
      <path className="atlas-bank" d={river} fill="none" />
      <path className="atlas-bridges" d="m176 390 20 29m-14-32 20 28m104-122 17 31m-11-34 16 31m108-26-15 32m21-29-17 32m145 37 14 33m-9-37 15 33m45-90 23 26m-18-31 23 26m143-26-9 32m15-30-9 32" fill="none" />
      <g className="atlas-locality">
        {districts.map(({ name, x, y }, index) => (
          <g key={name} transform={`translate(${x} ${y})`} className="atlas-district" data-active={name === district}>
            <circle className="atlas-beacon" r="4" style={{ animationDelay: `${-index * .7}s` }} />
            <circle className="atlas-district-dot" r="3.5" />
            <text x="12" y="4">{name.toUpperCase()}</text>
          </g>
        ))}
        <text x="366" y="331" className="atlas-water-label" transform="rotate(30 366 331)">THAMES</text>
      </g>
      <g className="atlas-compass" transform="translate(801 402)">
        <circle r="32" fill="none" strokeDasharray=".5 4.5" />
        <circle r="24" fill="none" />
        <path d="M0-30 5-5 30 0 5 5 0 30-5 5-30 0-5-5Z" />
        <path className="atlas-compass-north" d="M0-30 5-5 0 0Z" />
        <text y="-39" textAnchor="middle">N</text>
      </g>
    </svg>
  );
}
