const districts = [
  { name: "Bloomsbury", x: 343, y: 152 },
  { name: "Aldgate", x: 660, y: 213 },
  { name: "Clerkenwell", x: 506, y: 101 },
  { name: "Southwark", x: 497, y: 444 },
  { name: "Westminster", x: 161, y: 316 },
  { name: "Limehouse", x: 768, y: 253 },
  { name: "Tower Hill", x: 631, y: 256 },
];

export function CaseBoardAtlas() {
  return (
    <svg className="board-atlas" viewBox="0 0 900 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="atlas-land" fill="none" stroke="currentColor">
        <path d="M44 133 165 57 279 38 411 58 532 29 721 73 830 55M11 226l162-53 113-9 129 39 130-61 153 12 189-24M24 329l150-73 122-25 131 9 107 32 117-12 144-72 99-15M22 446l124-105 119-55 83 7m240 24 108 34 143-4 61-32M102 512l110-87 84-27 99 20 107 50 159-8 149-32" />
        <path d="m90 13 36 88 15 74-14 99-43 105-14 110M181 0l18 89 65 80 24 59-48 75-25 118-31 119M312 0l-27 75 31 67 59 52 39 43m-44 89-73 81-17 133M414 0l21 83-15 89 40 62m-35 150 29 77 1 79M542 0l-19 78 16 66 96 45 20 72-22 81 24 120-37 78M693 0l-24 64 31 95 1 72 77 83 18 101 3 125M809 0l-27 69 8 74 30 55 44 64 24 171" />
        <path d="m82 146 80-52 64-18m-62 98 26-26 40-15m-45 77 67-18 82 8 33 18m-207 40 62-21 43-5m-145 81 83-24 47-22m75-172 74 9 83-24 62 4 54 29m-77 71 49-15 41-8 40 19m-65-147 54 13 39 39 29 61m-294 284 55 20 69 29m29-56 71-22 75 4 85 33m-274 58 84-32 85-11 83-29m-7-39 88 7" />
      </g>
      <path className="atlas-river" d="M-24 385c83 49 158 56 230 7s105-120 183-101c70 17 90 96 164 90s66-100 137-106c64-5 121 65 234 26" fill="none" />
      <path className="atlas-bank" d="M-24 385c83 49 158 56 230 7s105-120 183-101c70 17 90 96 164 90s66-100 137-106c64-5 121 65 234 26" fill="none" />
      <g className="atlas-locality">
        {districts.map(({ name, x, y }, index) => (
          <g key={name} transform={`translate(${x} ${y})`}>
            <circle className="atlas-beacon" r="4" style={{ animationDelay: `${-index * .7}s` }} />
            <circle r="4" />
            <text x="12" y="4">{name.toUpperCase()}</text>
          </g>
        ))}
        <text x="366" y="331" className="atlas-water-label" transform="rotate(30 366 331)">THAMES</text>
      </g>
    </svg>
  );
}
