import { useId } from "react";
import type { Room } from "@/engine/schema";
import { SceneIllustration } from "./scene-illustration";

const wallColors: Record<Room["scene"], string> = {
  "counting-house": "#3d414b", study: "#41483c", cellar: "#414657", archive: "#4b3e49",
  workshop: "#4f4341", office: "#3c4750", observatory: "#37485c", clockworks: "#594841",
  printworks: "#514447", registry: "#484c47", "signal-house": "#394d4b", tower: "#42496b",
};
const windowScenes = new Set<Room["scene"]>(["counting-house", "study", "cellar", "archive", "workshop", "office", "observatory"]);
const spines = ["#7e4d43", "#8b7453", "#44515c", "#6b5558", "#877f59", "#526557"];
const floorSeams = [90, 238, 369, 497, 625, 753, 881, 1010];

export function RoomArtwork({ scene }: { scene: Room["scene"] }) {
  const id = useId();
  const fill = (name: string) => `url(#${id}-${name})`;

  return (
    <svg aria-hidden="true" viewBox="0 0 1000 550" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}-wall`} x2="0" y2="1">
          <stop stopColor="#121824" /><stop offset=".62" stopColor={wallColors[scene]} /><stop offset="1" stopColor="#2b2630" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x2="0" y2="1">
          <stop stopColor="#4b3c36" /><stop offset="1" stopColor="#1d191c" />
        </linearGradient>
        <linearGradient id={`${id}-wood`} x2=".85" y2="1">
          <stop stopColor="#5f483e" /><stop offset=".57" stopColor="#392b2c" /><stop offset="1" stopColor="#201d24" />
        </linearGradient>
        <linearGradient id={`${id}-bevel`} x2=".8" y2="1">
          <stop stopColor="#907158" /><stop offset=".38" stopColor="#4c3730" /><stop offset="1" stopColor="#211f25" />
        </linearGradient>
        <linearGradient id={`${id}-steel`} x2=".88" y2="1">
          <stop stopColor="#58606a" /><stop offset=".52" stopColor="#414750" /><stop offset="1" stopColor="#262d3a" />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x2="1" y2="1">
          <stop stopColor="#e5c086" /><stop offset=".54" stopColor="#917058" /><stop offset="1" stopColor="#46343a" />
        </linearGradient>
        <linearGradient id={`${id}-sky`} x2="0" y2="1">
          <stop stopColor="#0c1427" /><stop offset=".62" stopColor="#303e5b" /><stop offset="1" stopColor="#70748a" />
        </linearGradient>
        <radialGradient id={`${id}-cold`}>
          <stop stopColor="#9faaea" stopOpacity=".65" /><stop offset="1" stopColor="#6676b0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-light`}>
          <stop stopColor="#ffd792" stopOpacity=".66" /><stop offset=".3" stopColor="#d99950" stopOpacity=".33" />
          <stop offset="1" stopColor="#bf6e3f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-vignette`} cx=".45" cy=".52" r=".65">
          <stop offset=".18" stopColor="#0c0d12" stopOpacity="0" /><stop offset="1" stopColor="#090a10" stopOpacity=".69" />
        </radialGradient>
        <pattern id={`${id}-paper`} width="34" height="48" patternUnits="userSpaceOnUse">
          <path d="M17 0C7 13 4 20 17 37c13-17 10-24 0-37ZM17 9v20m-10-8 10 10 10-10M0 48l17-10 17 10" fill="none" stroke="#ccb092" strokeOpacity=".16" strokeWidth=".75" />
        </pattern>
        <pattern id={`${id}-brick`} width="112" height="46" patternUnits="userSpaceOnUse">
          <path d="M0 0h112M0 23h112M56 0v23M0 23v23" fill="none" stroke="#10141e" strokeOpacity=".43" strokeWidth="1.5" />
        </pattern>
        <clipPath id={`${id}-pane`}><path d="M309 206V108a83 65 0 0 1 166 0v98Z" /></clipPath>
      </defs>

      <path d="M0 0h1000v550H0z" fill={fill("wall")} />
      <path d="M0 15h1000v404H0z" fill={fill(scene === "cellar" || scene === "signal-house" ? "brick" : "paper")} />
      <path d="M0 417h1000v133H0z" fill={fill("floor")} />
      <path d="M0 0h1000v19H0Z" fill="#1b1c24" />
      <path d="M0 22h1000m-1000 5h1000" stroke="#9d785e" strokeOpacity=".4" strokeWidth="3" />
      <path d="M0 352h1000v65H0Z" fill={fill("wood")} />
      <path d="M0 350h1000M0 358h1000M0 407h1000m-1000 10h1000" stroke="#83634d" strokeOpacity=".57" strokeWidth="3" />
      {floorSeams.map((x) => <path key={x} d={`M${500 + (x - 500) * .57} 419 ${x} 550`} stroke="#181824" strokeOpacity=".8" />)}
      <path d="M0 453h1000M0 499h1000" fill="none" stroke="#756054" strokeOpacity=".42" />
      <path d="m306 415 168-1 169 136H318Z" fill="#8696d4" opacity=".065" />
      <ellipse cx="338" cy="508" rx="258" ry="45" fill="#0b0b13" opacity=".34" />

      <g>
        <path d="M42 37h216l15 15v358H42z" fill="#100e18" opacity=".5" />
        <path d="M37 35h230v18H37zM48 53h207v352H48Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="5" />
        <path d="M66 64h172v290H66Z" fill="#131520" stroke="#281e24" strokeWidth="4" />
        {[96, 177, 257].map((row, index) => (
          <g key={row}>
            {Array.from({ length: 10 }, (_, column) => {
              const height = 36 + ((index * 17 + column * 13) % 29);
              const x = 70 + column * 16;
              const y = row + 51 - height;
              return (
                <g key={column}>
                  <rect x={x} y={y} width="12" height={height} rx="1" fill={spines[(index * 3 + column) % spines.length]} stroke="#242028" />
                  <path d={`M${x + 2} ${y + 6}h8m-8 5h8m-8 ${height - 19}h8`} stroke="#e5c496" strokeOpacity=".39" strokeWidth="1" />
                </g>
              );
            })}
            <path d={`M61 ${row + 52}h180v9H61Z`} fill={fill("wood")} stroke="#6e5748" strokeWidth="2" />
          </g>
        ))}
        <path d="M60 359h83v36H60zm97 0h83v36h-83z" fill={fill("wood")} stroke="#8f6d51" strokeOpacity=".57" strokeWidth="2" />
        <path d="M121 378h10m38 0h10" stroke="#b99b74" strokeWidth="3" strokeLinecap="round" />
      </g>

      {windowScenes.has(scene) ? (
        <g>
          <ellipse cx="397" cy="139" rx="174" ry="143" fill={fill("cold")} opacity=".38" />
          <path d="M300 209V108a92 74 0 0 1 184 0v101Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="8" />
          <g clipPath={fill("pane")}>
            <path d="M305 37h176v172H305Z" fill={fill("sky")} />
            <circle cx="431" cy="98" r="16" fill="#d7c7ac" opacity=".8" />
            <path d="M300 175h18v-20h18v21h20v-29l21-16 22 16v26h20v-18h17v-14l18-15 19 15v34h12v39H300Z" fill="#192439" opacity=".87" />
            <path d="M333 175h4m37-22h4m65 7h4m10 2h4m-78 18h4" stroke="#eebc7e" strokeWidth="2.5" opacity=".47" />
            <g stroke="#b9c8f1" strokeWidth="1" opacity=".23" className="room-falling-rain">
              <path d="M322 38l-8 49m35-51-7 56m28-70-5 60m38-56-9 78m26-41-9 59m42-86-13 71m26-44-9 53M319 95l-7 49m35-38-7 50m31-46-7 56m31-48-7 51m47-27-7 50m36-58-7 47M322 186l-7 49m38-48-7 58m47-66-7 47m47-44-8 49" />
            </g>
          </g>
          <path d="M392 43v163m-82-70h165m-165 46h165" stroke="#4e4a56" strokeWidth="5" />
          <path d="M296 207h192l5 12H291Z" fill={fill("wood")} stroke="#896e5a" strokeWidth="3" />
        </g>
      ) : <SceneIllustration scene={scene} />}

      <g>
        <path d="M306 270h185v143H306z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="6" />
        <path d="M326 398v-59a71 58 0 0 1 142 0v59Z" fill="#1c1921" stroke="#806b57" strokeWidth="5" />
        <path d="M318 281h156m-145 19h138m-120 59h101m-102 22h101" stroke="#735a50" strokeOpacity=".61" />
        <path d="M287 254h224l-15 17H303Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="4" />
        <path d="m353 404 22-20 13 7 22-12 35 25Z" fill="#895341" />
        <path d="M364 401q-5-14 9-19l13 18q-12-17 11-38 2 14 11 23l5-13q15 16 12 29Z" fill="#ecad63" opacity=".88" className="room-flame" />
        <ellipse cx="401" cy="388" rx="127" ry="86" fill={fill("light")} className="room-candle-glow" />
      </g>

      <path d="M528 48h209v133H528Z" fill="#1b1720" opacity=".65" />
      <path d="M536 49h194v119H536Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="6" />
      <path d="M546 59h174v99H546Z" fill="#243238" stroke="#202127" strokeWidth="2" />
      <path d="M556 83h59m-59 14h49m-49 12h76m22 24 20-22 16 7 20-23m-154 38h44m-44 8h28" fill="none" stroke="#c5bca5" strokeOpacity=".51" strokeWidth="1.75" />
      <path d="M556 156h155" stroke="#b19981" strokeOpacity=".39" strokeWidth="3" />
      <path d="M664 153h23" stroke="#d3bea4" strokeWidth="2.5" />

      <path d="M793 429V133a89 61 0 0 1 178 0v296Z" fill="#100f19" opacity=".75" />
      <path d="M804 422V129a78 53 0 0 1 156 0v293Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="9" />
      <path d="M820 414V134a62 43 0 0 1 124 0v280Z" fill="#342a30" stroke="#745945" strokeWidth="3" />
      <path d="M834 219v-79a47 38 0 0 1 94 0v79Zm0 43h94v134h-94Z" fill={fill("wood")} stroke="#80614a" strokeWidth="3" />
      <path d="M841 211v-69a40 32 0 0 1 80 0v69Zm0 58h80v120h-80Z" fill="none" stroke="#bc906b" strokeOpacity=".27" />
      <path d="M911 232h17v33h-17Z" rx="3" fill={fill("gold")} />
      <circle cx="919" cy="245" r="6" fill="#d7b57c" stroke="#46343a" strokeWidth="2" />
      <path d="M919 256v4" stroke="#362731" strokeWidth="2" />
      <path d="M791 425h183l10 8H781Z" fill="#4e4144" stroke="#26232c" strokeWidth="3" />

      <g>
        <ellipse cx="769" cy="135" rx="25" ry="38" fill="#8b7063" stroke={fill("gold")} strokeWidth="4" />
        <ellipse cx="769" cy="135" rx="19" ry="31" fill="none" stroke="#392a32" strokeWidth="2" />
        <path d="M751 156q0-15 13-20l-1-7q-8-6-2-17 8-10 16-2 5 9-3 19l1 7q13 4 14 20Z" fill="#382b35" />
        <path d="M760 111q5-7 14-3m-21 38 10-8" fill="none" stroke="#b49c86" strokeOpacity=".55" />
      </g>

      <path d="M580 409v-143l14-22h135l19 22v143h-18v17h-25v-17h-83v17h-25v-17Z" fill="#171b25" stroke="#352e37" strokeWidth="5" />
      <path d="m580 266 15-21h135l18 21Z" fill="#73707a" stroke="#232732" strokeWidth="3" />
      <path d="M584 269h159v132H584Z" fill={fill("steel")} stroke="#78747c" strokeWidth="4" />
      <path d="M596 282h135v105H596Z" fill="none" stroke="#262830" strokeWidth="5" />
      <path d="M599 286h128v97H599Z" fill="none" stroke="#9b9290" strokeOpacity=".54" strokeWidth="1.5" />
      {[{x:593,y:277},{x:735,y:277},{x:593,y:393},{x:735,y:393}].map(({ x, y }) =>
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#282a37" stroke="#94909a" strokeWidth="1" />
      )}
      <circle cx="663" cy="333" r="23" fill="#202632" stroke={fill("gold")} strokeWidth="4" />
      <circle cx="663" cy="333" r="16" fill="none" stroke="#b19f85" strokeWidth="2" strokeDasharray="1.5 3.5" />
      <circle cx="663" cy="333" r="8" fill={fill("gold")} />
      <path d="M663 316v17h15m-27 22h26" stroke="#cdaf87" strokeWidth="2" strokeLinecap="round" />
      <path d="M713 322v27" stroke="#bc9a70" strokeWidth="4" strokeLinecap="round" />

      <g>
        <path d="M209 454h339v31h-13v50h-24v-47H245v47h-23v-50h-13Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="5" />
        <path d="m174 450 65-63h270l53 63Z" fill={fill("wood")} stroke={fill("bevel")} strokeWidth="6" />
        <path d="m196 444 50-48h253l47 48Z" fill="#57423f" stroke="#74594b" strokeWidth="2" />
        <path d="m211 437 34-28h248l37 28m-288-19h270" fill="none" stroke="#926f53" strokeOpacity=".48" />
        <path d="M177 450h383v16H177Z" fill={fill("wood")} stroke="#927055" strokeWidth="3" />
        <path d="M262 476h225v24H262Z" fill="#2f2630" stroke="#755747" strokeWidth="2" />
        <path d="M363 488q10 10 20 0" fill="none" stroke="#bb9b72" strokeWidth="3" />
        <path d="m303 434 23-33 66 1 13 32Z" fill="#a88e75" stroke="#5b4947" strokeWidth="2" />
        <path d="m312 432 17-28 63 2 9 26Z" fill="#d4b996" />
        <path d="m330 414 49 1m-53 5h55m-59 5 31 1" stroke="#735b51" strokeWidth="1.5" />
        <path d="M388 416l28-21" stroke="#30303b" strokeWidth="2.5" />
        <ellipse cx="457" cy="433" rx="19" ry="5" fill="#9a7b5a" />
        <path d="M457 428v-21" stroke={fill("gold")} strokeWidth="4" />
        <circle cx="457" cy="400" r="25" fill="#4c676f" stroke={fill("gold")} strokeWidth="3" />
        <path d="M438 398h40m-22-23q-24 22 1 50m1-50q24 22-1 50" fill="none" stroke="#b6ae8c" strokeOpacity=".62" strokeWidth="1.2" />
        <path d="M249 426q15-7 31 0l-7 4h-16Z" fill={fill("gold")} />
        <path d="M264 426v-21m-8 1h16l-3-17h-10Z" stroke={fill("gold")} strokeWidth="2.5" fill="#a46f44" />
        <path d="M264 392q-8-11 0-22 9 14 0 22Z" fill="#ffe2a2" className="room-flame" />
        <ellipse cx="264" cy="381" rx="140" ry="102" fill={fill("light")} className="room-candle-glow" />
      </g>
      <path d="M0 0h1000v550H0Z" fill={fill("vignette")} />
    </svg>
  );
}
