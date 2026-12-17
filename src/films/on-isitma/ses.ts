/**
 * ÖN ISITMA — SES OLAY LİSTESİ
 *
 * `npm run film -- on-isitma ses` → events.json + mix.py. Bütün kareler script.ts'ten (B) hesaplanır.
 * Kaynaklar: audio/library (yalnızca CC0). Gerçek su dökülmesi ve damlama için Freesound CC0 kayıtları.
 * Müzik yok; naylon gitar yalnızca kapanışın imzası.
 */
import {rand} from '../../system/organic';
import {B} from './script';
import {CLIPS} from './recording';

const L = 'audio/library';
const imp = (f: string) => `${L}/kenney-impact-sounds/${f}.ogg`;
const ui = (f: string) => `${L}/kenney-interface-sounds/${f}.wav`;
const rpg = (f: string) => `${L}/kenney-rpg-audio/${f}.ogg`;
const ny = (n: string) => `${L}/meta-nylon-guitar/INSGuitarNylon_${n}_01.ogg`;
const fs = (f: string) => `${L}/freesound-cc0/${f}.mp3`;
const POUR = fs('fs_676071_pixapexelaudio'); // "Pouring Water 1": 0–7,5 sn kesintisiz döküş
const DRIP = fs('fs_181715_keweldog'); // "drip coffee": 2–53 sn seyrek damlama

type Crop = {pre_ms?: number; len_ms: number; fade_ms?: number; hp_hz?: number; saturate?: number; start_s?: number};
type Ev = {id: string; file: string; frame: number; gain_db: number; rate?: number; reverse?: boolean; align?: 'onset' | 'end' | 'start'; crop?: Crop; why: string};

const v = B.v60;
const p = B.part;
const g = B.gear;
const m = B.mat;
const f = B.fin;

/* Sahne 3–4: moleküllerin parçacık yüzeyini geçtiği kareler (scenes.tsx'teki formülle aynı). */
const FAMS = [
  {f: 'asit', n: 44, delay: 0, dur: 34},
  {f: 'kafein', n: 24, delay: 16, dur: 48},
  {f: 'iri', n: 18, delay: 36, dur: 70},
];
const RATE = {sicak: {asit: 1, kafein: 1, iri: 1}, serin: {asit: 0.72, kafein: 0.55, iri: 0.34}} as const;
const crossings = (mode: 'sicak' | 'serin', gap: number) => {
  const fr: number[] = [];
  for (const {f: fam, n, delay, dur} of FAMS) {
    const r = RATE[mode][fam as 'asit'];
    for (let i = 0; i < n; i++) fr.push(Math.round(p.flow - 8 + (delay + rand(`${fam}s${i}`) * 120) / r + (dur / r) * 0.35));
  }
  const kept: number[] = [];
  for (const x of fr.filter((x) => x > p.flow && x < p.cup + 6).sort((a, b) => a - b)) if (!kept.length || x - kept[kept.length - 1] >= gap) kept.push(x);
  return kept;
};
// iki panel aynı anda çalışır: sıcakta sık ve tiz, serinde seyrek ve pes; aynı kareye düşenler seyreltilir
const hot = crossings('sicak', 6);
const cool = crossings('serin', 13).filter((x) => !hot.some((h) => Math.abs(h - x) < 3));

/* Final: kahve telvesi düşer — kum gibi, kısa tıkırtı kümesi. */
const grains = Array.from({length: 9}, (_, i) => Math.round(f.grounds - 2 + i * 2.6 + rand(`gr${i}`) * 2));

const sfx: Ev[] = [
  /* ---- Sahne 1: soğuk V60'a sıcak su (akış 0–zoom arası görünür) ---- */
  {id: 'dokulme-1', file: POUR, frame: 0, gain_db: -21, align: 'start', crop: {start_s: 0.2, len_ms: 4800, fade_ms: 120}, why: 'Açılış: ibrikten V60\'a kesintisiz döküş'},
  {id: 'dokulme-1b', file: POUR, frame: 132, gain_db: -23, align: 'start', crop: {start_s: 2.6, len_ms: 4600, fade_ms: 900}, why: 'Döküş sürer; yakınlaşmada uzaklaşıp biter'},
  {id: 'yakinlasma', file: rpg('cloth_2'), frame: v.zoom + 2, gain_db: -17, rate: 0.9, why: 'Duvarın kesitine yakınlaşma'},
  {id: 'seramik', file: imp('impact_plate_light_003'), frame: v.ilk + 6, gain_db: -20, why: '"İlk döküş": porselen duvar ısıyı çeker — seramik dokunuşu'},
  {id: 'dokulme-2', file: POUR, frame: v.pour2, gain_db: -27, align: 'start', crop: {start_s: 4.0, len_ms: 1400, fade_ms: 250}, why: '2. döküş: taze sıcak su'},
  {id: 'dokulme-3', file: POUR, frame: v.pour3, gain_db: -28, align: 'start', crop: {start_s: 5.4, len_ms: 1300, fade_ms: 250}, why: '3. döküş: taze sıcak su'},
  {id: 'dalis', file: rpg('cloth_2'), frame: v.diveEnd, gain_db: -16, reverse: true, align: 'end', rate: 0.9, why: 'Kahve parçacığına dalış: ters kayma, içeride biter'},
  {id: 'dalis-plip', file: ui('drop_004'), frame: v.diveEnd - 2, gain_db: -25, rate: 0.75, why: 'Parçacığın yüzeyinden geçiş'},
  /* ---- Sahne 3–4: iki parçacık, bileşenler çözünür ---- */
  ...hot.map((fr, i): Ev => ({id: `sicak-${i + 1}`, file: ui('click_005'), frame: fr, gain_db: -29, rate: 1.55 + rand(`hs${i}`) * 0.3, why: 'Daha sıcak: bileşenler hızlı ve bol çıkar'})),
  ...cool.map((fr, i): Ev => ({id: `serin-${i + 1}`, file: ui('drop_003'), frame: fr, gain_db: -27, rate: 0.7 + rand(`cs${i}`) * 0.12, why: 'Daha serin: aynı bileşenler yavaş ve seyrek'})),
  {id: 'fincan', file: imp('impact_plate_light_000'), frame: p.cupEnd - 4, gain_db: -19, why: 'Çözünenler fincana iner: fincan dokunuşu'},
  {id: 'parcacik-cikis', file: rpg('cloth_3'), frame: p.exit + 2, gain_db: -18, rate: 0.85, why: 'Fincanlar kadrajdan çekilir'},
  /* ---- Sahne 5: diğer ekipmanlar ---- */
  ...Array.from({length: 6}, (_, i): Ev => ({id: `ekipman-${i + 1}`, file: i % 2 ? rpg('book_flip_3') : rpg('book_flip_2'), frame: g.items + i * 6 + 2, gain_db: -21 + (i === 0 ? 2 : 0), rate: 0.95 + i * 0.04, why: 'Ekipmanlar sırayla yerine oturur'})),
  {id: 'ekipman-cikis', file: rpg('cloth_3'), frame: g.exit + 2, gain_db: -19, rate: 1.1, why: 'Ekipmanlar çekilir'},
  /* ---- Sahne 6: porselen / plastik ---- */
  {id: 'malzeme', file: rpg('book_flip_2'), frame: m.start + 3, gain_db: -18, why: 'Porselen ve plastik kesitleri girer'},
  {id: 'malzeme-porselen', file: imp('impact_plate_light_003'), frame: m.heat + 4, gain_db: -21, rate: 0.9, why: '"Malzemeye": kalın porselen duvar'},
  {id: 'malzeme-plastik', file: imp('impact_generic_light_000'), frame: m.heat + 14, gain_db: -23, rate: 1.4, why: 'İnce plastik duvar: daha hafif, kuru'},
  {id: 'malzeme-cikis', file: rpg('cloth_3'), frame: m.exit + 2, gain_db: -19, rate: 0.95, why: 'Paneller çekilir'},
  /* ---- Final: ön ısıtma, sonra aynı döküş ---- */
  {id: 'ibrik-gelir', file: rpg('cloth_2'), frame: f.start + 6, gain_db: -19, rate: 1.1, why: 'V60 ve ibrik yeniden girer'},
  {id: 'on-isitma', file: POUR, frame: f.flow, gain_db: -21, align: 'start', crop: {start_s: 1.2, len_ms: 1100, fade_ms: 220}, why: 'Ön ısıtma suyu dökülür'},
  {id: 'suzulme', file: DRIP, frame: f.flow + 10, gain_db: -26, align: 'start', crop: {start_s: 8.0, len_ms: 1600, fade_ms: 300}, why: 'Su uçtan sürahiye süzülür'},
  {id: 'surahi-cikis', file: rpg('cloth_3'), frame: f.carafeOut + 2, gain_db: -19, rate: 1.05, why: 'Isıtma suyu atılır: sürahi kayar'},
  ...grains.map((fr, i): Ev => ({id: `telve-${i + 1}`, file: ui(i % 3 ? 'click_005' : 'select_002'), frame: fr, gain_db: -28 + rand(`gg${i}`) * 3, rate: 1.7 + rand(`gp${i}`) * 0.5, why: 'Kahve yatağa dökülür: kum gibi'})),
  {id: 'yakinlasma-2', file: rpg('cloth_2'), frame: f.push + 2, gain_db: -18, rate: 0.9, why: 'Aynı kesite yakınlaşma'},
  {id: 'dokulme-son', file: POUR, frame: f.pour, gain_db: -22, align: 'start', crop: {start_s: 3.2, len_ms: 2600, fade_ms: 500}, why: 'Aynı ilk döküş, bu kez ılık ekipmana'},
  {id: 'uzaklasma', file: rpg('cloth_2'), frame: f.pull + 30, gain_db: -19, reverse: true, align: 'end', rate: 0.95, why: 'Geri çekiliş: ters kayma'},
  {id: 'dokulme-kapanis', file: POUR, frame: f.pull + 24, gain_db: -30, align: 'start', crop: {start_s: 5.0, len_ms: 2500, fade_ms: 700}, why: 'Akış yeniden görünür: uzak, yumuşak'},
  {id: 'surahi-doner', file: ui('glass_002'), frame: f.pull + 14, gain_db: -22, rate: 0.85, why: 'Sürahi geri döner'},
  {id: 'kahve-damlar', file: DRIP, frame: f.pull + 22, gain_db: -25, align: 'start', crop: {start_s: 14.0, len_ms: Math.round(((B.total - f.pull - 22) / 30) * 1000), fade_ms: 400}, why: 'Demlenen kahve sürahiye damlar'},
  {id: 'kapanis-1', file: ny('StringG_Vel01Finger_G3'), frame: f.text.landed + 3, gain_db: -25, why: '"Önce ısıtın.": yumuşak çözülüş (1)'},
  {id: 'kapanis-2', file: ny('StringB_Vel01Finger_B3'), frame: f.text.landed + 6, gain_db: -27, why: 'Çözülüş (2)'},
  {id: 'kapanis-3', file: ny('StringG_Vel01Finger_D4'), frame: f.text.landed + 9, gain_db: -28, why: 'Çözülüş (3)'},
];

/** Efekt veriyolunu dış sesin ~12 LU altına taşıyan ortak kazanç (ölçümle ayarlanır). */
const BOOST = 15;
for (const e of sfx) e.gain_db += BOOST;

export default {
  fps: 30,
  master_db: 0,
  totalFrames: B.total,
  voice: {file: 'audio/vo/on-isitma.mp3', clips: CLIPS.map((c) => ({id: c.id, rec: c.rec, atFrame: c.at}))},
  /** Duvarın ısınması: alçak, sıcak doku (mix.py `heat`). Döküşler ilerledikçe ve ön ısıtmada kısılır: "etki azalıyor". */
  textures: [
    {id: 'duvar-isinir', frame: v.ilk - 12, endFrame: v.dive + 4, pressureFrom: v.pour2, gain_db: -22, peak_db: -28, why: 'İlk döküş: porselen duvar ısıyı çeker; sonraki döküşlerde azalır'},
    {id: 'malzeme-isinir', frame: m.heat - 6, endFrame: m.exit + 8, pressureFrom: m.heat + 40, gain_db: -25, peak_db: -27, why: 'Porselen ve plastik duvar ısınır'},
    {id: 'on-isitma-isinir', frame: f.flow, endFrame: f.push - 4, pressureFrom: f.rinseEnd, gain_db: -24, peak_db: -30, why: 'Ön ısıtma suyu duvarı ısıtır'},
  ],
  duck: {db: 2.5, threshold_db: -42, attack_s: 0.04, release_s: 0.3},
  sfx,
};
