/** Altyazı verisi ve denetimi (saf; Remotion'a bağlı değil). Katman: subtitles.tsx. */
import type {Cue} from './principles';

export type Sub = {lines: string[]; in: number; out: number};

/** Alt kenar (px): Reels arayüzünün kapattığı alt 400 px'in hemen üstü. */
export const SUB_BOTTOM = 1500;
export const SUB_TOP = (n: number) => SUB_BOTTOM - n * 60;

/** Derleme anı denetimi: satır sınırı ve ekran metniyle (statement/figure/shout, çıkış payı 14 kare) çakışma. */
export const checkSubs = (subs: Sub[], cues: Cue[]) => {
  for (const s of subs) {
    if (s.lines.length > 2 || s.lines.some((l) => l.length > 42)) throw new Error(`Altyazı "${s.lines[0]}" 2 × 42 sınırını aşıyor`);
    for (const c of cues)
      if (['statement', 'figure', 'shout'].includes(c.kind) && s.in < c.out + 14 && s.out > c.in)
        throw new Error(`Altyazı "${s.lines[0]}" ekran metni [${c.id}] ile çakışıyor`);
  }
  return subs;
};
