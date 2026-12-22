import { FolderOpen } from "lucide-react";

const plates: Record<string, React.ReactNode> = {
  "missing-ledger": (
    <>
      <path d="M76 46h110l34 32v108H76zM186 46v32h34M96 126h103M96 149h103M96 169h68" />
      <path d="M64 58H50v142h157v-14M92 60h46v49H92zM152 92h48M152 106h33" />
      <path d="m105 77 9 8 11-12M236 81h14v119h-27" className="plate-detail" />
      <circle className="plate-medallion" cx="200" cy="161" r="21" />
      <path d="m190 160 7 7 13-14" className="plate-detail" />
    </>
  ),
  "locked-study": (
    <>
      <path d="M88 198V80l18-21h88l18 21v118zM78 110h144M105 87v99m89-99v99" />
      <path d="M127 120a23 23 0 1 1 46 0v50h-46zM147 137h7v18h-7zm-2-12a6 6 0 1 1 12 0 6 6 0 0 1-12 0Z" />
      <circle className="plate-detail" cx="150" cy="133" r="39" strokeDasharray="2 10" />
      <path d="M100 48h100m-85 154v10m70-10v10" className="plate-detail" />
    </>
  ),
  "clockmakers-cipher": (
    <>
      <circle cx="150" cy="120" r="66" />
      <circle cx="150" cy="120" r="57" />
      <circle cx="150" cy="120" r="46" strokeDasharray="3 9.04" strokeWidth="5" />
      <path d="M150 70v11m50 39h-11m-39 50v-11m-50-39h11m39-36v36l22 18" />
      <circle className="plate-medallion" cx="150" cy="120" r="6" />
      <path d="M150 43v11m0 132v11m-77-77H62m165 0h11M94 64l-8-8m120 8 8-8M94 176l-8 8m120-8 8 8" className="plate-detail" />
    </>
  ),
  "forgers-workshop": (
    <>
      <path d="M84 45h119v126H84zm17 21h86m-86 26h51m-51 17h51m-51 17h38m47-58-69 105" />
      <circle className="plate-medallion" cx="177" cy="136" r="25" />
      <circle cx="177" cy="136" r="17" />
      <path d="m170 135 7-8 7 8-7 9zm-40 45h93m-82 8h72M78 59H66v130h49" className="plate-detail" />
    </>
  ),
  "archive-of-shadows": (
    <>
      <path d="M73 53h155v143H73zm0 50h155m-155 48h155M88 64h32v29H88zm46 0h28v29h-28zm42 0h36v29h-36zM90 114h51v26H90zm66 0h55v26h-55zm-66 48h121v24H90z" />
      <path d="M97 78h14m31 0h13m38 0h12M111 126h10m56 0h13m-60 48h43" />
      <path d="M65 65h8m155 122h9m-12-134v-14m-148 14v-14" className="plate-detail" />
    </>
  ),
  "saboteur": (
    <>
      <path d="M68 62h164v116H68zm0 29h164m-164 62h164M94 72h10m9 0h10m9 0h10m9 0h10m9 0h10m9 0h10m9 0h10" />
      <path d="M87 131h32l11-23 12 32 15-21 16 9h42M89 108h122m-122 29h122" strokeDasharray="3 7" />
      <path d="M87 128h31l12-24 12 35 15-22 16 11h42" className="plate-detail" />
      <circle cx="92" cy="163" r="5" /><circle cx="113" cy="163" r="5" /><circle className="plate-medallion" cx="134" cy="163" r="5" />
    </>
  ),
  "moriartys-loop": (
    <>
      <circle cx="150" cy="120" r="65" />
      <circle cx="150" cy="120" r="52" strokeDasharray="2 10" />
      <ellipse cx="150" cy="120" rx="76" ry="27" transform="rotate(-31 150 120)" />
      <ellipse cx="150" cy="120" rx="76" ry="27" transform="rotate(31 150 120)" />
      <path className="plate-detail" d="M149 42v155m-76-77h154m-100-66 23-13 23 13m-46 131 23 13 23-13" />
      <circle className="plate-medallion" cx="150" cy="120" r="7" />
      <circle className="plate-medallion" cx="186" cy="83" r="6" /><circle className="plate-medallion" cx="114" cy="157" r="6" />
    </>
  ),
};

export function CasePlate({ caseId }: { caseId: string }) {
  return (
    <svg className="case-plate" viewBox="0 0 300 240" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <path d="M30 65V31h41m158 0h41v34M30 175v34h41m158 0h41v-34" className="plate-corners" />
      <path d="M30 120h17m206 0h17m-120-89v12m0 154v12" className="plate-corners" />
      <g className="case-plate-object">{plates[caseId] ?? <FolderOpen x={104} y={74} width={92} height={92} strokeWidth={1} />}</g>
    </svg>
  );
}
