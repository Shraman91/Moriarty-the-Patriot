import { WindowRain } from "./window-rain";

const puddles = [
  { x: 597, y: 726, radius: 23, delay: -0.6 },
  { x: 680, y: 759, radius: 30, delay: -1.75 },
  { x: 554, y: 771, radius: 34, delay: -2.3 },
  { x: 633, y: 813, radius: 38, delay: -3.1 },
  { x: 739, y: 862, radius: 45, delay: -0.2 },
  { x: 502, y: 889, radius: 37, delay: -2.8 },
];

export function LondonScene() {
  return (
    <div className="london-scene" aria-hidden="true">
      <svg viewBox="0 0 900 980" preserveAspectRatio="xMidYMid slice" className="london-art">
        <defs>
          <linearGradient id="alley-sky" x2=".5" y2="1">
            <stop stopColor="#151e24" /><stop offset=".57" stopColor="#394445" /><stop offset="1" stopColor="#312a21" />
          </linearGradient>
          <linearGradient id="alley-road" x2=".3" y2="1">
            <stop stopColor="#4c4540" /><stop offset=".7" stopColor="#231e19" /><stop offset="1" stopColor="#0e0d0d" />
          </linearGradient>
          <linearGradient id="alley-coat" x2="1" y2="0">
            <stop stopColor="#0b0d0e" /><stop offset=".8" stopColor="#101113" /><stop offset="1" stopColor="#463126" />
          </linearGradient>
          <radialGradient id="alley-lamp">
            <stop stopColor="#ffd995" stopOpacity=".7" /><stop offset=".3" stopColor="#e5a544" stopOpacity=".38" />
            <stop offset="1" stopColor="#d79137" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="alley-fog">
            <stop stopColor="#afa991" stopOpacity=".75" /><stop offset="1" stopColor="#88897b" stopOpacity="0" />
          </radialGradient>
          <pattern id="alley-bricks" width="66" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 0H66M0 15H66M20 0V15M50 15V30" fill="none" stroke="#828279" strokeOpacity=".23" />
          </pattern>
          <filter id="alley-soft"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="alley-grain"><feTurbulence baseFrequency=".58" numOctaves="3" stitchTiles="stitch" /></filter>
        </defs>
        <path fill="url(#alley-sky)" d="M0 0h900v980H0z" />
        <path fill="#272f32" d="M334 592V418h26v-30h11v30h16v-75h22v-19h13v19h24v-11h18v-41h10v41h14v-16h11v16h14v-49h8v-35h5v35h9v90h22v-36h10v-23h11v23h20v252z" />
        <path fill="#222a2d" d="M0 64 72 104 176 205 222 303l75 50v74l74 37v171L0 775Z" />
        <path fill="#2a2d2d" d="M900 22 788 104l-51 79-73 47-37 90-69 31-51 76v203l393 137Z" />
        <path fill="#171e22" d="M900 0 807 63 772 132l-41 30v410l169 108zM0 0l92 102v553L0 739z" />
        <path fill="url(#alley-bricks)" opacity=".65" d="M0 75 254 331v357L0 783zM900 95 704 224v448l196 93z" />
        <g fill="#161c1f" stroke="#464844" strokeWidth="3">
          <path d="M119 239q38-26 75 38v107l-75-41zM121 425l73 37v116l-73-16zM211 344q30-17 55 34v64l-55-24zM803 202q36-59 71-51v134l-71 47zM801 397l73-49v139l-73 36zM739 288q23-42 48-39v97l-48 29zM739 427l48-30v125l-48 21zM658 372l32-23v71l-32 15z" />
        </g>
        <g stroke="#977350" strokeWidth="3" opacity=".62">
          <path d="m806 236 63-41m-35-2v111m-29 150 66-38m-35-41v127m-95-182 43-26m-19-33v96m-640 7 61 31m-30-74v55m59 32 44 20" />
        </g>
        <path fill="#1d2325" d="m0 654 397-75 96-3 407 94v310H0z" />
        <path fill="url(#alley-road)" d="m419 580 71 1L900 922v58H0v-77z" />
        <path fill="#777064" opacity=".31" d="M0 878l417-293L48 894zM493 585l407 282v35z" />
        <g fill="none" stroke="#8e8270" opacity=".28">
          <path d="m403 615 129 1m-169 19 196 2m-230 22 266 3m-315 26 353 4m-408 35 456 4m-537 44 589 4M89 827l713 10M23 908l864 15m-461-335L255 980m185-391-62 391m85-391 48 391m-27-391 189 391" />
        </g>
        <ellipse className="alley-mist" cx="474" cy="580" rx="405" ry="144" fill="url(#alley-fog)" />
        <ellipse className="alley-mist alley-mist--low" cx="700" cy="661" rx="315" ry="76" fill="url(#alley-fog)" />
        <g className="alley-reflection">
          <ellipse cx="639" cy="747" rx="214" ry="71" fill="url(#alley-lamp)" opacity=".48" />
          <g fill="none" strokeLinecap="round">
            <path d="m547 718 111 1m-133 18 202 3m-185 15 74 2m-27 21 135 4m-172 33 121 4m-79 29 114 3m-81 39 152 7" stroke="#d49a59" opacity=".43" strokeWidth="4" filter="url(#alley-soft)" />
            <path d="m559 739 55 1m52 2 30 1m-117 32 94 3m-55 34 50 2m-30 29 62 2m-29 30 87 7" stroke="#efb468" opacity=".3" />
          </g>
        </g>
        <g fill="none" stroke="#e2b982" strokeWidth="1.4">
          {puddles.map(({ x, y, radius, delay }) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <ellipse className="alley-ripple" rx={radius} ry={radius * 0.13} style={{ animationDelay: `${delay}s` }} />
              <ellipse className="alley-ripple" rx={radius * 0.7} ry={radius * 0.09} style={{ animationDelay: `${delay + 0.28}s` }} />
            </g>
          ))}
        </g>
        <g className="lamp-halo">
          <ellipse cx="673" cy="322" rx="210" ry="255" fill="url(#alley-lamp)" />
          <ellipse cx="673" cy="322" rx="76" ry="100" fill="url(#alley-lamp)" />
        </g>
        <g stroke="#171717" strokeLinejoin="round">
          <path d="M668 364h10l4 346h-17z" fill="#2d2922" strokeWidth="4" />
          <path d="M662 698h23l4 35h-33zM659 366h29l-11 13h-8z" fill="#28221c" strokeWidth="4" />
          <path d="m650 300 45 0-7 59h-31z" fill="#ffce78" strokeWidth="5" />
          <path d="m651 300 22-23 24 23z" fill="#30261a" strokeWidth="4" />
          <path d="M674 303v54m-11-54 4 54m18-54-4 54m-9-80v-14" fill="none" strokeWidth="3" />
          <path d="M673 382v310" fill="none" stroke="#ba8040" strokeWidth="2" opacity=".7" />
        </g>
        <path className="alley-lamp-glass" fill="#fff1c4" d="M668 310h5v40h-4zM676 310h8l-4 40h-4z" />
        <ellipse cx="557" cy="817" rx="104" ry="17" fill="#0a0c0d" opacity=".8" filter="url(#alley-soft)" />
        <g fill="url(#alley-coat)" stroke="#101011" strokeWidth="3" strokeLinejoin="round">
          <path d="M523 657 576 659l-1 77 12 63 19 12-2 8-38-3-15-66-5-63-9 70-9 55-38 4-5-7 22-10 4-51z" />
          <path d="M535 489q-18-9-19-36l16-20 32 4 12 21-7 9-4 18-8 11 3 21-28 3z" />
          <path d="M503 441q14-7 25-7l-6-46q27-15 53-2l-1 45q15 0 25 5l-2 7q-46 17-94 5z" />
          <path d="m527 499 29 8 9-9 11 18q20 6 31 24l15 90-16 38-10-8-4-28-2-34 1 54 12 66q-36 15-56-5-26 25-58 6l13-69 1-53-8 67-15 7-11-10 6-57 11-64q12-20 34-26z" />
        </g>
        <path d="m527 504 10 39 14 17 13-43 13 8-12 29-14 12-8 141m53-101 4 30 13 23m-94-137-15 30 13 21-12 54m43-194 19-4m-42-40q23-9 47-4" fill="none" stroke="#8b694b" strokeWidth="2" opacity=".53" />
        <path d="m614 653 9 137q0 12-10 14" fill="none" stroke="#252019" strokeWidth="5" />
        <path fill="#a49a85" filter="url(#alley-grain)" opacity=".15" d="M0 0h900v980H0z" style={{ mixBlendMode: "soft-light" }} />
      </svg>
      <WindowRain />
    </div>
  );
}
