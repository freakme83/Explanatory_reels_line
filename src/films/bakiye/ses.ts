/**
 * BAKİYE — SES OLAY LİSTESİ
 *
 * `npm run events -- bakiye` → out/bakiye/events.json; `python3 tools/audio/mix.py bakiye` mikser.
 * Bütün kareler script.ts'ten (B) ve görüntünün kendi olay modellerinden (wall.ts, wallscene.tsx, manhattan.tsx)
 * hesaplanır: ses, ekranda gerçekten olan olaya oturur. Kaynaklar yalnızca audio/library (CC0). Müzik yok;
 * naylon gitar rakam ve sonuç anlarının işitsel imzası.
 */
import {rand} from '../../system/organic';
import {B} from './script';
import {CLIPS, REC} from './recording';
import {eventFrames} from './wall';
import {goldFlights} from './wallscene';
import {ease, prog} from '../../system/motion';
import {SM} from './script';

const L = 'audio/library';
const imp = (f: string) => `${L}/kenney-impact-sounds/${f}.ogg`;
const ui = (f: string) => `${L}/kenney-interface-sounds/${f}.wav`;
const rpg = (f: string) => `${L}/kenney-rpg-audio/${f}.ogg`;
const ny = (n: string) => `${L}/meta-nylon-guitar/INSGuitarNylon_${n}_01.ogg`;

type Crop = {pre_ms?: number; len_ms: number; fade_ms?: number; hp_hz?: number; saturate?: number; start_s?: number};
type Ev = {id: string; file: string; frame: number; gain_db: number; rate?: number; reverse?: boolean; align?: 'onset' | 'end' | 'start'; crop?: Crop; why: string};

/** Seyreltme: en az `gap` kare arayla, en çok `max` olay. */
const thin = (fs: number[], gap: number, max: number) => {
  const out: number[] = [];
  for (const f of fs) if (!out.length || f - out[out.length - 1] >= gap) out.push(f);
  return out.slice(0, max);
};
const within = (fs: number[], a: number, b: number) => fs.filter((f) => f >= a && f < b);

/* Kameranın yakın planda gördüğü sütunlar (≈ 78–95): kart oturuşları ve servisler, film karesine çevrilmiş. */
const near = eventFrames(76, 96);
const lands = near.lands.map((t) => t + B.liveStart);
const serves = near.serves.map((t) => t + B.liveStart);

const topLands = thin(within(lands, B.liveStart + 20, B.whip.at), 4, 22);
const bottomServes = thin(within(serves, B.whip.at + 8, B.pull.at + 10), 4, 12);
const wideBoth = thin(within([...lands, ...serves].sort((a, b) => a - b), B.pull.at + 10, B.fin.at + 60), 6, 14);

const goldTurns = thin(goldFlights.map((g) => g.turn).sort((a, b) => a - b), 3, 18);
const goldLands = thin(goldFlights.map((g) => g.leave + B.gold.flight - 3).sort((a, b) => a - b), 3, 22);

const m = B.manhattan.start;
// pencere yanışları: manhattan.tsx'teki yanma eğrisinin (lit oranı) her artış karesi
const lightFrames: number[] = [];
for (let f = SM.lightFrom, prev = 0; f <= SM.lightFrom + SM.lightDur; f++) {
  const n = Math.round(prog(f, SM.lightFrom, SM.lightDur, ease.time) * 175);
  if (n > prev) lightFrames.push(m + f);
  prev = n;
}
const lightTicks = thin(lightFrames, 2, 26);

const fz = B.final;

const sfx: Ev[] = [
  /* ---- Açılış ---- */
  {id: 'bardak', file: imp('impact_wood_light_001'), frame: 1, gain_db: -24, rate: 1.25, why: 'İlk kare: karton bardağın tok, kuru varlığı'},
  {id: 'isim', file: rpg('cloth_3'), frame: B.label.in, gain_db: -19, rate: 1.9, why: '"Starbucks" bardağa kalemle yazılır'},
  {id: 'geri-cekilme', file: rpg('cloth_2'), frame: B.zoom.at + B.zoom.dur, gain_db: -12, reverse: true, align: 'end', rate: 0.75, why: 'Kamera 40 kat geri çekilir: ters kayma, duvar ortaya çıkınca biter'},
  {id: 'geri-cekilme-2', file: rpg('cloth_3'), frame: B.zoom.at + B.zoom.dur - 6, gain_db: -17, reverse: true, align: 'end', rate: 0.6, why: 'Geri çekilmenin gövdesi'},
  {id: 'rakam-17', file: imp('impact_wood_light_003'), frame: B.debt.landed - 8, gain_db: -16, why: '1,7 yerine oturur'},
  {id: 'rakam-17-nota', file: ny('StringG_Vel01Finger_G3'), frame: B.debt.landed - 6, gain_db: -15, why: 'Borcun büyüklüğü: pes nota'},
  /* ---- Nasıl mı? ---- */
  {id: 'dalis', file: rpg('cloth_2'), frame: B.dive.at + 2, gain_db: -13, rate: 1.25, why: 'Duvarın tepesine dalış'},
  {id: 'dalis-son', file: ui('drop_004'), frame: B.dive.at + B.dive.dur - 2, gain_db: -20, rate: 0.7, why: 'Dalış tepede durur'},
  /* ---- Canlı sistem ---- */
  ...topLands.map((f, i): Ev => ({id: `kart-${i + 1}`, file: ui(i % 3 ? 'click_005' : 'select_002'), frame: f, gain_db: -23 - (i % 2), rate: 1.25 + rand(`kt${i}`) * 0.5, why: 'Kart sütunun tepesine oturur, bardağa döner'})),
  {id: 'kirbac', file: rpg('cloth_3'), frame: B.whip.at + 1, gain_db: -13, rate: 1.6, why: 'Kırbaç kamera: tepeden dibe'},
  ...bottomServes.map((f, i): Ev => ({id: `servis-${i + 1}`, file: ui(i % 2 ? 'drop_003' : 'drop_002'), frame: f + 3, gain_db: -21, rate: 0.85 + rand(`sv${i}`) * 0.35, why: 'Bardak dolup servis edilir'})),
  {id: 'genis', file: rpg('cloth_2'), frame: B.pull.at + B.pull.dur, gain_db: -15, reverse: true, align: 'end', rate: 0.9, why: 'Geri çekilme: bütün sistem'},
  ...wideBoth.map((f, i): Ev => ({id: `sistem-${i + 1}`, file: ui(i % 2 ? 'click_005' : 'drop_002'), frame: f, gain_db: -29, rate: 1.1 + rand(`ws${i}`) * 0.5, why: 'Sistem uzaktan da işler: seyrek, alçak'})),
  /* ---- Finansman ---- */
  {id: 'akis', file: rpg('cloth_3'), frame: B.fin.stream + 2, gain_db: -16, rate: 0.6, why: 'Altın akış duvarın altından uzanır'},
  {id: 'finansman', file: ny('StringB_Vel01Finger_B3'), frame: B.fin.text.landed - 4, gain_db: -15, why: '"Sürekli finansman"'},
  /* ---- 222 milyon ---- */
  {id: 'zemin', file: rpg('cloth_2'), frame: B.gold.tilt + 2, gain_db: -16, rate: 1.05, why: 'Kamera duvarı yukarı iter, zemin açılır'},
  ...goldTurns.map((f, i): Ev => ({id: `altin-${i + 1}`, file: ui('glass_002'), frame: f, gain_db: -25, rate: 1.05 + rand(`gd${i}`) * 0.5, why: 'Öngörülen bardak altına döner: ince çınlama'})),
  ...goldLands.map((f, i): Ev => ({id: `yigin-${i + 1}`, file: imp(i % 2 ? 'impact_plate_light_003' : 'impact_plate_light_000'), frame: f, gain_db: -23, rate: 1.0 + rand(`yg${i}`) * 0.35, why: 'Bardak yığına oturur'})),
  {id: 'rakam-222', file: imp('impact_wood_light_003'), frame: B.breakage.landed - 8, gain_db: -15, why: '222 yerine oturur'},
  {id: 'rakam-222-nota', file: ny('StringG_Vel01Finger_D4'), frame: B.breakage.landed - 6, gain_db: -13, why: 'Gelir: yükselen nota'},
  {id: 'duvar-cikis', file: rpg('cloth_2'), frame: B.gold.exit + 4, gain_db: -16, rate: 0.9, why: 'Duvar kadrajdan çıkar'},
  /* ---- Manhattan ---- */
  {id: 'uzama', file: rpg('creak_3'), frame: m + 6, gain_db: -19, rate: 0.7, why: 'Yığınlar gökdelenlere uzar'},
  ...lightTicks.map((f, i): Ev => ({id: `pencere-${i + 1}`, file: ui('click_005'), frame: f, gain_db: -27, rate: 1.8 + rand(`pc${i}`) * 0.4, why: 'Pencereler birer birer yanar'})),
  {id: 'rakam-175', file: ny('StringG_Vel01Finger_G4'), frame: B.homes.landed - 6, gain_db: -13, why: '175 daire: parlak nota'},
  {id: 'rakam-175-tok', file: imp('impact_wood_light_001'), frame: B.homes.landed - 8, gain_db: -18, why: '175 yerine oturur'},
  /* ---- Final ---- */
  {id: 'izgara', file: rpg('cloth_2'), frame: fz.start + fz.pullDur, gain_db: -13, reverse: true, align: 'end', rate: 0.7, why: 'Manhattan bir karoya küçülür: uzun ters kayma'},
  {id: 'dalga-1', file: rpg('book_flip_2'), frame: fz.wave + 2, gain_db: -17, why: 'Dalga: her şey kesik çizgili ihtimale döner (1)'},
  {id: 'dalga-2', file: rpg('book_flip_3'), frame: fz.wave + 14, gain_db: -19, why: 'Dalga dışa yayılır (2)'},
  {id: 'cozulus-1', file: ny('StringG_Vel01Finger_G3'), frame: fz.text.landed + 3, gain_db: -15, why: 'Final cümlesi: yumuşak çözülüş (1)'},
  {id: 'cozulus-2', file: ny('StringB_Vel01Finger_B3'), frame: fz.text.landed + 6, gain_db: -17, why: 'Çözülüş (2)'},
  {id: 'cozulus-3', file: ny('StringG_Vel01Finger_D4'), frame: fz.text.landed + 9, gain_db: -18, why: 'Çözülüş (3)'},
];

/** Referans dengesi: efekt veriyolu dış sesin ~12 LU altında (ölçülüp ayarlanır). */
const BOOST = 3;
for (const e of sfx) e.gain_db += BOOST;

export default {
  fps: 30,
  master_db: 1.0,
  totalFrames: B.total,
  voice: {file: REC.file, clips: CLIPS.map((c) => ({id: c.id, rec: c.rec, atFrame: c.at}))},
  textures: [],
  duck: {db: 2.5, threshold_db: -42, attack_s: 0.04, release_s: 0.3},
  sfx,
};
