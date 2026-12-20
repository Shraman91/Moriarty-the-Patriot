import type { CSSProperties } from "react";

const streakLayers = [
  { name: "distant", count: 46, offset: 13, duration: 1.5, length: 16 },
  { name: "near", count: 25, offset: 53, duration: 0.75, length: 32 },
] as const;

function spread(index: number, multiplier: number) {
  return ((index * multiplier) % 101) / 101;
}

function streaks(layer: typeof streakLayers[number]) {
  return Array.from({ length: layer.count }, (_, index) => {
    const seed = index + layer.offset;
    const duration = layer.duration + spread(seed, 47) * 0.65;
    return {
      left: `${spread(seed, 37) * 100}%`,
      height: `${layer.length + spread(seed, 61) * layer.length * 1.3}px`,
      animationDuration: `${duration}s`,
      animationDelay: `${-spread(seed, 79) * duration}s`,
      "--rain-opacity": 0.3 + spread(seed, 29) * 0.35,
    } as CSSProperties;
  });
}

const paneDrops = Array.from({ length: 14 }, (_, index) => {
  const seed = index + 21;
  const duration = 4.2 + spread(seed, 47) * 4.6;
  return {
    left: `${spread(seed, 37) * 100}%`,
    top: `${spread(seed, 19) * 78 + 1}%`,
    animationDuration: `${duration}s`,
    animationDelay: `${-spread(seed, 73) * duration}s`,
    "--pane-run": `${80 + spread(seed, 29) * 130}px`,
    "--pane-drift": `${(spread(seed, 43) - 0.5) * 13}px`,
    "--pane-size": `${2 + spread(seed, 67) * 2}px`,
  } as CSSProperties;
});

export function WindowRain() {
  return (
    <div className="window-rain">
      {streakLayers.map((layer) => (
        <div key={layer.name} className={`air-rain air-rain--${layer.name}`}>
          {streaks(layer).map((style, index) => <span key={index} className="rain-streak" style={style} />)}
        </div>
      ))}
      {paneDrops.map((style, index) => <span key={index} className="pane-drop" style={style} />)}
    </div>
  );
}
