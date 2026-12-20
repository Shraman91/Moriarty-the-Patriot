"use client";

import { useSyncExternalStore } from "react";
import { useGame } from "@/engine/store";

function subscribe(listener: () => void) {
  return useGame.persist.onFinishHydration(listener);
}

export function useGameReady() {
  return useSyncExternalStore(subscribe, useGame.persist.hasHydrated, () => false);
}
