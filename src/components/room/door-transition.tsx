"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePreferences } from "@/lib/preferences";

export function DoorTransition() {
  const system = useReducedMotion();
  const player = usePreferences((state) => state.reducedMotion);
  if (system || player) return null;
  return (
    <div className="door-transition" aria-hidden="true">
      <motion.div initial={{ x: "0%" }} animate={{ x: "-102%" }}
        transition={{ duration: 0.48, ease: "easeOut" }} />
      <motion.div initial={{ x: "0%" }} animate={{ x: "102%" }}
        transition={{ duration: 0.48, ease: "easeOut" }} />
    </div>
  );
}
