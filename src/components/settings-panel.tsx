"use client";

import { usePreferences } from "@/lib/preferences";

const toggles = [
  { key: "sound", title: "Soundscape", description: "Rain at the window and the steady tick of a clock." },
  { key: "reducedMotion", title: "Reduce motion", description: "Keep rain, flicker, and other animated effects still." },
  { key: "dyslexiaFont", title: "Reading font", description: "Use a plain, wider-spaced typeface for menus and case notes." },
  { key: "timer", title: "Room timer", description: "Time each master lock and save your personal best on this device." },
] as const;

export function SettingsPanel() {
  const preferences = usePreferences();
  return (
    <div className="settings-card">
      {toggles.map(({ key, title, description }) => (
        <label className="setting-row" key={key}>
          <span><strong>{title}</strong><small>{description}</small></span>
          <input type="checkbox" checked={preferences[key]} onChange={(event) => preferences.setPreference(key, event.target.checked)} />
        </label>
      ))}
      <label className="setting-row">
        <span><strong>Volume</strong><small>{preferences.volume}%</small></span>
        <input type="range" min="0" max="100" value={preferences.volume} onChange={(event) => preferences.setPreference("volume", Number(event.target.value))} />
      </label>
    </div>
  );
}
