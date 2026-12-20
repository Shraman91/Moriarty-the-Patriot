"use client";

import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { useGame } from "@/engine/store";

function duration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function RoomTimer({ id, solvedAt }: { id: string; solvedAt?: number }) {
  const [started] = useState(Date.now);
  const [now, setNow] = useState(started);
  const best = useGame((state) => state.bestTimes[id]);
  const record = useGame((state) => state.recordTime);
  useEffect(() => {
    if (solvedAt !== undefined) {
      if (solvedAt > started) record(id, solvedAt - started);
      return;
    }
    const ticker = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(ticker);
  }, [id, record, solvedAt, started]);
  return <span className="room-timer"><Clock3 size={15} />
    {solvedAt === undefined ? duration(now - started) : "Lock open"}
    {best !== undefined && ` · Best ${duration(best)}`}
  </span>;
}
