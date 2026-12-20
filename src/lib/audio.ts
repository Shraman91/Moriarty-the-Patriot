const sampleRate = 16000;
type Sound = "rain" | "clock" | "page" | "lock";
const lengths: Record<Sound, number> = { rain: 7, clock: 2, page: 0.44, lock: 0.31 };
const buffers = new Map<Sound, AudioBuffer>();
const ambience = new Map<Sound, AudioBufferSourceNode>();
let context: AudioContext | undefined;
let gain: GainNode | undefined;
let enabled = false;

function synthesize(sound: Sound, audio: AudioContext) {
  const buffer = audio.createBuffer(1, Math.round(lengths[sound] * sampleRate), sampleRate);
  const samples = buffer.getChannelData(0);
  let filtered = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate;
    const noise = Math.random() * 2 - 1;
    filtered = 0.84 * filtered + 0.16 * noise;
    const tone = (hz: number) => Math.sin(2 * Math.PI * hz * t);
    const tick = t % 1;
    const waveform = {
      rain: (filtered * 0.57 + noise * 0.065) * Math.min(1, t * 40, (lengths.rain - t) * 40),
      clock: (tone(t < 1 ? 695 : 520) * 0.12 + noise * 0.11) * Math.exp(-tick * 135) * Math.min(1, tick * 850),
      page: (filtered * 0.66 + noise * 0.19) * Math.sin(Math.PI * t / lengths.page) ** 2,
      lock: (tone(250) * 0.22 + tone(1220) * 0.1 + noise * 0.24) * Math.exp(-t * 23) * Math.min(1, t * 650),
    };
    samples[i] = waveform[sound];
  }
  return buffer;
}

function start(sound: Sound, loop: boolean) {
  if (!context || !gain) return;
  const buffer = buffers.get(sound) ?? synthesize(sound, context);
  buffers.set(sound, buffer);
  const track = context.createBufferSource();
  track.buffer = buffer;
  track.loop = loop;
  track.connect(gain);
  track.onended = () => track.disconnect();
  track.start();
  return track;
}

export function configureAudio(sound: boolean, volume: number) {
  enabled = sound;
  if (sound && !context && typeof AudioContext !== "undefined") {
    context = new AudioContext();
    gain = context.createGain();
    gain.connect(context.destination);
  }
  if (!context || !gain) return;
  gain.gain.value = sound ? Math.max(0, Math.min(1, volume / 100)) : 0;
  if (sound && context.state !== "running") void context.resume().catch(() => {});
  for (const loop of ["rain", "clock"] as const) {
    const playing = ambience.get(loop);
    if (sound && !playing) {
      const track = start(loop, true);
      if (track) ambience.set(loop, track);
    } else if (!sound && playing) {
      playing.stop();
      ambience.delete(loop);
    }
  }
}

export function playSound(sound: "page" | "lock") {
  if (enabled) start(sound, false);
}
