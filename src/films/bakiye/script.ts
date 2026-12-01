/**
 * BAKİYE · İŞARET LİSTESİ
 *
 * Ekrana gelen her şey ve dış ses burada zamanı ve amacıyla bildirilir. Zaman çizelgesi gerçek dış ses kaydının
 * kelime zamanlarından türetilir (recording.ts → W). Saf veri — Remotion'a bağlı değil.
 */
import type {Cue, FilmSpec, Voice} from '../../system/principles';
import {textSpan} from '../../system/timing';
import {REC, W, recToFilm} from './recording';

/** Kilitli dış ses metni (kullanıcı onaylı; kelime değiştirilmez). */
export const SCRIPT = Object.values(REC.sentences).map((s) => s.text);

/* ---------------- Ekran metni ---------------- */

export const copy = {
  hook: 'Tuhaf ama *gerçek*.',
  label: 'Starbucks',
  debt: {figure: '1,7', word: 'milyar dolar', unit: 'henüz servis edilmemiş ürün'},
  finance: 'Sürekli *finansman*',
  breakage: {figure: '222', word: 'milyon dolar', unit: 'gelir · 2026'},
  homes: {figure: '175', word: 'daire', unit: 'Manhattan'},
  closing: ['Tüketme', '*ihtimalimizden*', 'bile.'],
} as const;

/* ---------------- Zamanlama (kare, 30 fps) ---------------- */

/** Manhattan sahnesinin yerel kareleri (sahne başı = "Manhattan'da"). */
export const SM = {morph: 2, morphDur: 66, figure: W.n175 - (W.manhattan - 2), lightFrom: W.n175 - (W.manhattan - 2), lightDur: 34} as const;

const fig = (at: number, out: number) => ({in: at, landed: at + 22, out});
const finText = {in: W.surekli, landed: W.surekli + 22, out: W.saglarEnd};
const closing = textSpan(W.tuketme - 2, copy.closing, {final: true});
const total = Math.max(closing.out, recToFilm(REC.words.end) + 30);

export const B = {
  total,
  /** Kanca ilk karede okunur; "Starbucks" kelimesiyle bardağın üstüne isim yazılır. */
  hook: {in: -22, landed: 0, out: W.starbucks + 1},
  label: {in: W.starbucks + 3, landed: W.starbucks + 17, out: W.bir7 - 20},
  /** Geri çekilme: "müşterilerine" ile başlar, "1,7" ile biter. */
  zoom: {at: W.musterilerine - 2, dur: 76},
  debt: fig(W.bir7, W.nasil - 15),
  /** "Nasıl mı?": duvarın tepesine dalış; canlı sistem burada başlar. */
  dive: {at: W.nasil - 2, dur: 24},
  liveStart: W.nasil,
  whip: {at: W.birileri - 4, dur: 18},
  pull: {at: W.baskalari - 2, dur: 48},
  /** "Böylece…": alçak kadraj; duvarın altından altın akış; "sürekli finansman". */
  fin: {at: W.boylece, dur: 40, stream: W.boylece + 8, streamOut: W.saglarEnd, text: finText},
  /** "Üstelik…": kamera duvarı yukarı iter, zemin açılır; öngörülen bardaklar altına döner, yığınlar kurulur. */
  gold: {
    tilt: W.ustelik, tiltDur: 34,
    turnFrom: W.kullanilmayacagi, turnTo: W.bakiyelerinden + 12,
    leaveFrom: W.ongorulen + 6, leaveTo: W.milyon + 6, flight: 22,
    exit: W.ettiEnd - 30, exitDur: 30,
  },
  breakage: fig(W.n222, W.ettiEnd - 4),
  manhattan: {start: W.manhattan - 2, end: W.modern + 2},
  homes: fig(W.n175, W.modern - 18),
  /** Final: Manhattan karosu geri çekilir, ön ödeme ekonomisinin ızgarası; "değil, tüketme" ile her şey ihtimale döner. */
  final: {start: W.modern + 2, pullDur: 84, wave: W.degil, text: closing},
};

/* ---------------- Dış ses: gerçek kayıttan ---------------- */

export const voice: Voice[] = Object.entries(REC.sentences).map(([id, s]) => ({id, in: recToFilm(s.start), out: recToFilm(s.end), text: s.text}));
export const voiceIsRecording = true;

/* ---------------- İşaret listesi ---------------- */

const j = (l: ReadonlyArray<string>) => l.join(' ');
const g = B.gold;

export const cues: Cue[] = [
  {id: 'wall', kind: 'subject', idea: '*', in: 0, landed: 0, out: B.manhattan.start,
    purpose: 'Kahraman: yapılmamış kahveler duvarı. Kesik çizgili boş bardak = parası ödenmiş ama henüz servis edilmemiş ürün.'},
  {id: 'hook', kind: 'statement', idea: 'borç', ...B.hook, in: 0, text: copy.hook,
    purpose: 'Kanca ilk karede okunur; tek boş bardak yakından.'},
  {id: 'label', kind: 'word', idea: 'borç', ...B.label, text: copy.label,
    purpose: 'Starbucks referansı erken: bardağın üstüne isim yazılır (logo yok; barista kalemi).'},
  {id: 'pullback', kind: 'transition', idea: 'geçiş', in: B.zoom.at, landed: B.zoom.at + B.zoom.dur, out: B.zoom.at + B.zoom.dur,
    purpose: 'Kamera 40 kat geri çekilir: bardak, kadraja sığmayan duvarın tek tuğlası çıkar; dipte insan ölçek verir.'},
  {id: 'debt', kind: 'figure', idea: 'borç', ...B.debt, text: `${copy.debt.figure} ${copy.debt.word}`,
    purpose: 'Borcun büyüklüğü: duvarın kendisi (bir tarihte bekleyen stok).'},
  {id: 'dive', kind: 'transition', idea: 'geçiş', in: B.dive.at, landed: B.dive.at + B.dive.dur, out: B.dive.at + B.dive.dur,
    purpose: '"Nasıl mı?": duvarın tepesine dalış.'},
  {id: 'system', kind: 'illustration', idea: 'sistem', in: B.liveStart, landed: B.liveStart + 30, out: B.fin.at,
    purpose: 'Canlı sistem: kartlar yağar ve bardağa döner, alttan bardaklar servis edilir; kırbaç kamera tepeden dibe, sonra geri çekilme.'},
  {id: 'stream', kind: 'illustration', idea: 'finansman', in: B.fin.stream, landed: B.fin.stream + 30, out: B.fin.streamOut,
    purpose: 'Duvarın altından hiç durmayan altın akış: ödenmiş paranın sürekli şirkette kalması.'},
  {id: 'finance', kind: 'statement', idea: 'finansman', ...B.fin.text, text: copy.finance,
    purpose: 'Mekanizmanın adı: sürekli finansman.'},
  {id: 'gold-cups', kind: 'illustration', idea: 'gelir', in: g.turnFrom, landed: g.leaveTo, out: B.manhattan.start,
    purpose: 'Hiç kullanılmayacağı öngörülen bardaklar altına döner, duvardan ayrılır, iç içe yığınlar kurar (bir yılda biriken akış).'},
  {id: 'breakage', kind: 'figure', idea: 'gelir', ...B.breakage, text: `${copy.breakage.figure} ${copy.breakage.word}`,
    purpose: 'Bir yıllık gelir: duvardan ayrı birim (yığınlar), oranlanmaz.'},
  {id: 'manhattan', kind: 'illustration', idea: 'manhattan', in: B.manhattan.start, landed: B.manhattan.start + 68, out: B.manhattan.end,
    purpose: 'Altın yığınlar gökdelenlere uzar; kenar çizgileri katlara bölünür, tam 175 pencere yanar.'},
  {id: 'homes', kind: 'figure', idea: 'manhattan', ...B.homes, text: `${copy.homes.figure} ${copy.homes.word}`,
    purpose: 'Karşılaştırmanın sayısı: 175 daire.'},
  {id: 'economy', kind: 'illustration', idea: 'kapanış', in: B.final.start, landed: B.final.start + B.final.pullDur, out: total,
    purpose: 'Manhattan bir karoya küçülür: ön ödeme ekonomisinin ızgarası. "Tüketme ihtimali" ile her şey kesik çizgili ihtimale döner.'},
  {id: 'closing', kind: 'statement', idea: 'kapanış', ...closing, out: total, text: j(copy.closing), final: true,
    purpose: 'Sonuç: şirketler tüketme ihtimalimizden bile para kazanabilir.'},
];

export const spec: FilmSpec = {totalFrames: total, minSeconds: 28, maxSeconds: 38};

/** Harf ölçümü için filmdeki her metin, rolüyle. */
export const allText: {role: 'statement' | 'word' | 'figure' | 'shout' | 'unit'; text: string}[] = [
  {role: 'statement', text: copy.hook},
  {role: 'statement', text: copy.finance},
  ...copy.closing.map((text) => ({role: 'statement' as const, text})),
  {role: 'figure', text: copy.debt.figure},
  {role: 'figure', text: copy.breakage.figure},
  {role: 'figure', text: copy.homes.figure},
  {role: 'word', text: copy.debt.word},
  {role: 'unit', text: copy.debt.unit},
];

/* ---------------- Altyazı (standart katman, görüntüye gömülür) ----------------
 * Sabit yer, sabit biçim, hareketsiz (kesme ile girer/çıkar); animasyonun parçası değildir.
 * İlke: dış ses o anda ekranda yazanı aşağı yukarı söylüyorsa o bölümde hiç altyazı yoktur. Sonuç olarak altyazı ile
 * ekran metni hiçbir karede birlikte görünmez. Bu katman işaret listesi denetimine girmez.
 */
export type Sub = {lines: string[]; in: number; out: number};

export const subs: Sub[] = [
  {lines: ['Starbucks, müşterilerine', 'henüz servis etmediği yaklaşık'], in: B.hook.out + 14, out: W.bir7 - 1},
  {lines: ['Nasıl mı?'], in: W.nasil, out: W.milyonlarca - 1},
  {lines: ['Milyonlarca insan', 'Starbucks kartına para yüklüyor.'], in: W.milyonlarca, out: W.birileri - 1},
  {lines: ['Birileri kahvesini alırken,', 'başkaları yeniden para yüklüyor.'], in: W.birileri, out: W.boylece - 1},
  {lines: ['Böylece Starbucks,', 'müşterilerinden'], in: W.boylece, out: B.fin.text.in - 1},
  {lines: ['Üstelik şirket,', 'hiç kullanılmayacağı'], in: B.fin.text.out + 14, out: W.ongorulen - 1},
  {lines: ['öngörülen kart bakiyelerinden', '2026 yılında'], in: W.ongorulen, out: B.breakage.in - 1},
  {lines: ['Modern kapitalizmde şirketler', 'sadece tüketimimizden değil,'], in: W.modern, out: B.final.text.in - 1},
];
// denetim: altyazı hiçbir ekran metniyle aynı karede olamaz
for (const s of subs)
  for (const c of cues)
    if (['statement', 'figure', 'shout'].includes(c.kind) && s.in < c.out + 14 && s.out > c.in) throw new Error(`Altyazı "${s.lines[0]}" ekran metni [${c.id}] ile çakışıyor`);

