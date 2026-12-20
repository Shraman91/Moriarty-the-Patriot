import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { localGamePersistence } from "@/engine/storage";

type Preferences = {
  sound: boolean;
  volume: number;
  reducedMotion: boolean;
  dyslexiaFont: boolean;
  timer: boolean;
};

type PreferenceStore = Preferences & {
  setPreference: <Key extends keyof Preferences>(key: Key, value: Preferences[Key]) => void;
};

export const usePreferences = create<PreferenceStore>()(
  persist(
    (set) => ({
      sound: false,
      volume: 55,
      reducedMotion: false,
      dyslexiaFont: false,
      timer: false,
      setPreference: (key, value) => set((state) => ({ ...state, [key]: value })),
    }),
    { name: "moriarty-preferences", storage: createJSONStorage(() => localGamePersistence), skipHydration: true },
  ),
);
