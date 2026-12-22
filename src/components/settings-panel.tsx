"use client";

import { SlidersHorizontal, Volume2 } from "lucide-react";
import { useId } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { usePreferences } from "@/lib/preferences";

const toggles = [
  { key: "reducedMotion", title: "Reduce motion", description: "Keep rain, flicker, and other animated effects still." },
  { key: "dyslexiaFont", title: "Reading font", description: "Use a plain, wider-spaced typeface for menus and case notes." },
  { key: "timer", title: "Room timer", description: "Time each master lock and save your personal best on this device." },
] as const;

function PreferenceToggle({ title, description, checked, change }: {
  title: string;
  description: string;
  checked: boolean;
  change: (checked: boolean) => void;
}) {
  const note = useId();
  return (
    <label className="preference-row">
      <span><strong>{title}</strong><small id={note}>{description}</small></span>
      <span className="preference-switch">
        <input type="checkbox" role="switch" aria-label={title} aria-describedby={note}
          checked={checked} onChange={(event) => change(event.target.checked)} />
        <span className="preference-switch-track" aria-hidden="true" />
      </span>
    </label>
  );
}

export function SettingsPanel() {
  const preferences = usePreferences();
  return (
    <div className="preferences-grid">
      <Card className="preferences-panel">
        <CardHeader className="preferences-panel-header"><Volume2 size={20} aria-hidden="true" /><h2>Atmosphere</h2></CardHeader>
        <CardContent>
          <PreferenceToggle title="Soundscape" description="Rain at the window and the steady tick of a clock."
            checked={preferences.sound} change={(value) => preferences.setPreference("sound", value)} />
          <label className="preference-row">
            <span><strong>Volume</strong><small>{preferences.volume}%</small></span>
            <input type="range" aria-label="Volume" min="0" max="100" value={preferences.volume}
              onChange={(event) => preferences.setPreference("volume", Number(event.target.value))} />
          </label>
        </CardContent>
      </Card>
      <Card className="preferences-panel">
        <CardHeader className="preferences-panel-header"><SlidersHorizontal size={20} aria-hidden="true" /><h2>Play preferences</h2></CardHeader>
        <CardContent>
          {toggles.map(({ key, title, description }) => (
            <PreferenceToggle key={key} title={title} description={description}
              checked={preferences[key]} change={(value) => preferences.setPreference(key, value)} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
