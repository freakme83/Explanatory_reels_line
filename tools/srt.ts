/**
 * npm run srt -- <film>  →  out/<film>/<film>.srt
 *
 * Ayrı altyazı dosyası (videoya gömülmez). Kaynak: filmin script.ts'teki `voice` satırları (gerçek kayıttan,
 * film karesi cinsinden). Uzun cümleler en çok 2 satır × 42 karaktere bölünür; satır, kelime ortasından kesilmez.
 * İki satıra sığmayan cümle, tercihen noktalama yerinden, ardışık altyazılara bölünür; süre karakter payına göre dağıtılır.
 */
import {mkdirSync, writeFileSync} from 'node:fs';

const film = process.argv[2];
if (!film) throw new Error('Kullanım: npm run srt -- <film>');
const FPS = 30;
const MAX = 42;

const ts = (frame: number) => {
  const ms = Math.round((frame / FPS) * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/** Metni ≤MAX karakterlik satırlara böler (dengeli iki satır tercih edilir). */
const wrap = (text: string): string[] => {
  if (text.length <= MAX) return [text];
  const words = text.split(' ');
  let best: string[] = [text];
  let score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    if (a.length > MAX || b.length > MAX) continue;
    const s = Math.abs(a.length - b.length);
    if (s < score) {
      score = s;
      best = [a, b];
    }
  }
  return best;
};

const fits = (text: string) => wrap(text).every((l) => l.length <= MAX);

/** İki satıra sığmayan metni ikiye böler (dengeli; virgül/iki nokta sonrası tercih edilir), sığana dek yineler. */
const chunks = (text: string): string[] => {
  if (fits(text)) return [text];
  const words = text.split(' ');
  let best = 1;
  let score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const sc = Math.abs(a.length - (text.length - a.length - 1)) - (/[,:;]$/.test(a) ? 25 : 0);
    if (sc < score) {
      score = sc;
      best = i;
    }
  }
  return [...chunks(words.slice(0, best).join(' ')), ...chunks(words.slice(best).join(' '))];
};

(async () => {
  const {voice} = await import(`../src/films/${film}/script.ts`);
  const lines = [...voice].sort((a: {in: number}, b: {in: number}) => a.in - b.in);
  const cues: {in: number; end: number; text: string}[] = [];
  lines.forEach((v: {in: number; out: number; text: string}, i: number) => {
    const next = lines[i + 1];
    // okumaya biraz pay: bir sonraki satıra kadar en çok 0,6 sn daha ekranda kalır
    const end = Math.min(v.out + 18, next ? next.in - 1 : v.out + 18);
    const parts = chunks(v.text);
    let pos = 0;
    parts.forEach((t, k) => {
      const a = Math.round(v.in + ((v.out - v.in) * pos) / v.text.length);
      pos += t.length + 1;
      const b = k === parts.length - 1 ? end : Math.round(v.in + ((v.out - v.in) * pos) / v.text.length) - 1;
      cues.push({in: a, end: b, text: t});
    });
  });
  const out = cues.map((c, i) => `${i + 1}\n${ts(c.in)} --> ${ts(c.end)}\n${wrap(c.text).join('\n')}\n`);
  mkdirSync(`out/${film}`, {recursive: true});
  writeFileSync(`out/${film}/${film}.srt`, out.join('\n'));
  console.log(`→ out/${film}/${film}.srt (${out.length} altyazı)`);
})();
