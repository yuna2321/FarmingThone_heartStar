import { create } from "zustand";
import { save, type Choice } from "../api/journey";
let audio: AudioContext | undefined;
export const useGame = create<
  Choice & {
    sound: boolean;
    step: "home" | "parent" | "admin" | "color" | "friend" | "flight" | "ready";
    choose: (v: Partial<Choice>) => void;
  }
>((set, get) => ({
  color: -1,
  friend: 0,
  sound: true,
  step: "home",
  choose(v) {
    const { color, friend, sound } = get();
    const next = { color, friend, ...v };
    set(next);
    save(next);
    if (sound)
      try {
        audio ??= new AudioContext();
        const o = audio.createOscillator(),
          g = audio.createGain(),
          t = audio.currentTime;
        o.frequency.value = 523 + next.friend * 65;
        o.frequency.setValueAtTime(880, t + 0.08);
        g.gain.value = 0.07;
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        o.connect(g).connect(audio.destination);
        o.start();
        o.stop(t + 0.34);
      } catch {}
  },
}));
