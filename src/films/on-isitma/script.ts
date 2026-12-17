/**
 * ÖN ISITMA · İŞARET LİSTESİ
 *
 * Ekrana gelen her şey ve dış ses burada zamanı ve amacıyla bildirilir. Zaman çizelgesi gerçek dış ses
 * kaydından türetilir (recording.ts). Saf veri — Remotion'a bağlı değil.
 */
import {checkSubs, type Sub} from '../../system/subs';
import type {Cue, FilmSpec, Voice} from '../../system/principles';
import {textSpan} from '../../system/timing';
import {REC, recToFilm} from './recording';

const at = (id: keyof typeof REC.words) => recToFilm(REC.words[id]);

/* ---------------- Ekran metni ---------------- */

export const copy = {
  hook: ['Demleme suyunun', '*ikinci* işi'],
  pours: ['1. döküş', '2. döküş', '3. döküş'],
  temps: ['daha serin', 'daha sıcak'],
  gear: ['porselen', 'cam', 'metal', 'plastik', 'French press', 'portafiltre'],
  closing: ['Önce *ısıtın*.'],
} as const;

/* ---------------- Zamanlama (kare, 30 fps) ---------------- */

const closing = textSpan(at('onden') - 4, copy.closing, {final: true});
const total = Math.max(closing.out, at('end') + 30);

const zoom = at('ozellikle') - 8;
const pour2 = at('sonraki') + 8;
const pour3 = at('isindikca');
const dive = at('ancak') - 10;

export const B = {
  total,
  /** Sahne 1–2: dev kesit → duvara yakınlaşma → döküş döküş ısınma → yataktaki bir taneye dalış. */
  v60: {start: 0, isitiyor: at('isitiyor'), bedeli: at('bedeli'), zoom, zoomEnd: zoom + 34, ilk: at('ilk'), pour2, pour3, dive, diveEnd: dive + 26},
  /** Sahne 3–4: iki parçacık (daha serin / daha sıcak) → çözünenler fincana iner. */
  part: {start: dive, flow: at('dusuk'), cup: at('fincandaki') - 12, cupEnd: at('fincandaki') + 18, exit: at('ayni') - 16, end: at('ayni') + 2},
  /** Sahne 5: aynı kural, başka ekipmanlar. */
  gear: {start: at('ayni') + 2, items: at('ayni') + 4, exit: at('etki') - 14, end: at('etki') + 6},
  /** Sahne 6: porselen ↔ plastik, duvarın yakın kesiti. */
  mat: {start: at('etki'), heat: at('malzemeye'), exit: at('suyunuzun') - 14, end: at('suyunuzun') + 2},
  /** Sahne 7: ön ısıtma. */
  fin: {
    start: at('suyunuzun') - 6,
    flow: at('suyunuzun') + 12,
    rinseEnd: at('suyunuzun') + 40,
    carafeOut: at('suyunuzun') + 48,
    grounds: at('suyunuzun') + 56,
    push: at('paylasmamak') + 26,
    pour: at('paylasmamak') + 48,
    pull: at('onden') + 6,
    text: closing,
  },
  hook: {in: 0, landed: 0, out: at('soguk')},
};

/* ---------------- Dış ses: gerçek kayıttan ---------------- */

export const voice: Voice[] = Object.entries(REC.sentences).map(([id, s]) => ({id, in: recToFilm(s.start), out: recToFilm(s.end), text: s.text}));
export const voiceIsRecording = true;

/* ---------------- İşaret listesi ---------------- */

const j = (l: ReadonlyArray<string>) => l.join(' ');
const v = B.v60;
const p = B.part;

export const cues: Cue[] = [
  {id: 'v60', kind: 'subject', idea: '*', in: 0, landed: 0, out: v.diveEnd,
    purpose: 'Kahraman: Hario V60 02, kesit hâlinde. Isı renk olarak porselene işler; aynı çizim dev kesitten duvarın yakınına iner.'},
  {id: 'hook', kind: 'statement', idea: 'ikinci iş', ...B.hook, text: j(copy.hook),
    purpose: 'Merak: suyun görünmeyen ikinci işi. İlk karede okunur.'},
  {id: 'first-heat', kind: 'illustration', idea: 'ikinci iş', in: 0, landed: v.isitiyor, out: v.zoom,
    purpose: 'Sıcak su soğuk porseleni ısıtmaya başlar (bantlar iç yüzeyden içeri işler); "bedeli" ile sıvının rengi serinler.'},
  {id: 'zoom-wall', kind: 'transition', idea: 'geçiş', in: v.zoom, landed: v.zoomEnd, out: v.zoomEnd,
    purpose: 'Aynı çizimde duvara yakınlaşma: filtre, kaburgalar, hava boşlukları ve porselenin içi görünür.'},
  {id: 'pours', kind: 'illustration', idea: 'döküşler', in: v.zoom, landed: v.zoomEnd, out: v.dive,
    purpose: 'Döküş döküş: ilk döküşte sıvı çok serinler; sonrakilerde duvar ısındıkça kayıp küçülür ama sıfırlanmaz. Isı düzensiz işler.'},
  {id: 'pour-tags', kind: 'data', idea: 'döküşler', in: v.ilk, landed: v.ilk + 12, out: v.dive,
    purpose: 'Hangi döküşte olduğumuzu adlandırır (1., 2., 3.).'},
  {id: 'dive', kind: 'transition', idea: 'geçiş', in: v.dive, landed: v.diveEnd, out: v.diveEnd,
    purpose: 'Yataktaki tek bir taneye dalış: makrodan parçacık ölçeğine.'},
  {id: 'particles', kind: 'illustration', idea: 'çözünme', in: v.diveEnd, landed: p.flow, out: p.cup,
    purpose: 'İki parçacık: daha serin yatakta bileşenler daha yavaş çıkar; aileler farklı hızda ve aynı ölçüde yavaşlamaz.'},
  {id: 'temp-tags', kind: 'data', idea: 'çözünme', in: v.diveEnd, landed: v.diveEnd + 12, out: p.cup,
    purpose: 'Hangi parçacığın daha serin, hangisinin daha sıcak yatakta olduğunu adlandırır.'},
  {id: 'cups', kind: 'illustration', idea: 'denge', in: p.cup, landed: p.cupEnd, out: p.end,
    purpose: 'Parçacık filtrede kalır, çözünenler fincana iner: kahve rengi aynı, bileşen karışımı farklı (tat dengesi).'},
  {id: 'gear', kind: 'illustration', idea: 'malzeme', in: B.gear.start, landed: B.gear.items + 30, out: B.gear.end,
    purpose: 'Aynı kural başka ekipmanlarda: her birinin iç yüzeyi aynı biçimde ısınır.'},
  {id: 'gear-tags', kind: 'data', idea: 'malzeme', in: B.gear.items, landed: B.gear.items + 30, out: B.gear.end,
    purpose: 'Ekipmanların adları.'},
  {id: 'material', kind: 'illustration', idea: 'malzeme', in: B.gear.end, landed: B.mat.heat + 40, out: B.mat.end,
    purpose: 'Porselen ↔ plastik: kalın ve ağır duvar ısıyı derine çeker; ince plastikte ısı sığ kalır, sıvı daha az serinler.'},
  {id: 'fin', kind: 'illustration', idea: 'ön ısıtma', in: B.mat.end, landed: B.fin.rinseEnd, out: B.fin.push,
    purpose: 'Ön ısıtma eylemi: boş V60\'tan geçen su iç yüzeyi ısıtır, sürahiye akar ve atılır; sonra kahve konur.'},
  {id: 'replay', kind: 'illustration', idea: 'ön ısıtma', in: B.fin.push, landed: B.fin.pour + 30, out: total,
    purpose: 'Aynı döküş, bu kez ısıtılmış: Sahne 2\'nin kadrajı; duvar zaten ılık, sıvı az serinler (sıfır değil). Geri çekilişte demleme sürer.'},
  {id: 'replay-tag', kind: 'data', idea: 'ön ısıtma', in: B.fin.push + 20, landed: B.fin.push + 32, out: B.fin.pull,
    purpose: 'Sahne 2 ile aynı etiket: aynı ilk döküş olduğunu söyler.'},
  {id: 'closing', kind: 'statement', idea: 'ön ısıtma', ...closing, out: total, text: j(copy.closing), final: true,
    purpose: 'Sonuç: önce ısıtın.'},
];

export const spec: FilmSpec = {totalFrames: total, minSeconds: 40, maxSeconds: 46};

/** Harf ölçümü için filmdeki her metin, rolüyle. */
export const allText: {role: 'statement' | 'word' | 'figure' | 'shout' | 'unit'; text: string}[] = [
  ...copy.hook.map((text) => ({role: 'statement' as const, text})),
  ...copy.closing.map((text) => ({role: 'statement' as const, text})),
  ...[...copy.pours, ...copy.temps, ...copy.gear].map((text) => ({role: 'unit' as const, text})),
];

/* ---------------- Altyazı (standart katman, görüntüye gömülür: src/system/subtitles.tsx, src/system/subs.ts) ----------------
 * Kelime zamanlarından. Hook ("ikinci iş") ve kapanış ("Önce ısıtın.") ekranda yazarken altyazı yok.
 */
export const subs: Sub[] = checkSubs(
  [
    {lines: ['Soğuk ekipmanınızı ısıtıyor', 've bunun bir bedeli var.'], in: B.hook.out + 14, out: 241},
    {lines: ['Özellikle ilk döküşte seramik,', 'sudan önemli miktarda ısı çekebiliyor.'], in: 242, out: 390},
    {lines: ['Sonraki döküşlerde malzeme', 'ısındıkça bu etki azalıyor.'], in: 391, out: 515},
    {lines: ['Ancak daha düşük sıcaklıkta kahvedeki', 'bileşenler daha yavaş çözünüyor.'], in: 516, out: 657},
    {lines: ['Bu da fincandaki tat', 'dengesini değiştirebiliyor.'], in: 658, out: 755},
    {lines: ['Aynı fiziksel kural diğer demleme', 'ekipmanları için de geçerli.'], in: 756, out: 879},
    {lines: ['Etki, malzemeye ve ekipmanın', 'ağırlığına göre değişiyor.'], in: 880, out: 1002},
    {lines: ['Suyunuzun demleme gücünü', 'malzemeyle paylaşmamak için'], in: 1003, out: 1098},
    {lines: ['ekipmanınızı, özellikle de', 'ağır seramiği,'], in: 1099, out: B.fin.text.in - 1},
  ],
  cues,
);
