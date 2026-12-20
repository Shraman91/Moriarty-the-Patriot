"use client";

import { useEffect } from "react";
import Link from "next/link";
import { KeyRound, Volume2, VolumeX } from "lucide-react";
import { configureAudio, playSound } from "@/lib/audio";
import { usePreferences } from "@/lib/preferences";
import { useGame } from "@/engine/store";

let interacted = false;

export function Preferences() {
  useEffect(() => {
    const sync = () => {
      const { sound, volume, reducedMotion, dyslexiaFont } = usePreferences.getState();
      document.documentElement.dataset.motion = reducedMotion ? "reduced" : "auto";
      document.documentElement.dataset.readingFont = dyslexiaFont ? "accessible" : "themed";
      configureAudio(interacted && sound, volume);
    };
    function activate(event: Event) {
      if (!event.isTrusted || (event instanceof KeyboardEvent && event.key === "Tab")) return;
      interacted = true;
      sync();
      window.removeEventListener("click", activate);
      window.removeEventListener("keydown", activate);
    }
    function turnPage(event: MouseEvent) {
      if (!event.isTrusted || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (link && link.origin === window.location.origin && link.pathname !== window.location.pathname) playSound("page");
    }
    const unsubscribe = usePreferences.subscribe(sync);
    void usePreferences.persist.rehydrate();
    void useGame.persist.rehydrate();
    sync();
    window.addEventListener("click", activate);
    window.addEventListener("keydown", activate);
    window.addEventListener("click", turnPage);
    return () => {
      unsubscribe();
      window.removeEventListener("click", activate);
      window.removeEventListener("keydown", activate);
      window.removeEventListener("click", turnPage);
    };
  }, []);
  return null;
}

export function AudioToggle() {
  const sound = usePreferences((state) => state.sound);
  const setPreference = usePreferences((state) => state.setPreference);
  return (
    <button className="sound-button" type="button" aria-pressed={sound} onClick={() => setPreference("sound", !sound)}>
      {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
      <span>Sound <b>{sound ? "on" : "off"}</b></span>
    </button>
  );
}

export function ContinueInvestigation() {
  const last = useGame((state) => state.lastRoom);
  if (last) {
    return <Link className="continue-button" href={`/play/${last.caseId}/${last.roomId}`}><KeyRound size={17} /> Continue</Link>;
  }
  return <button className="continue-button" type="button" disabled><KeyRound size={17} /> Continue <small>No active case</small></button>;
}
