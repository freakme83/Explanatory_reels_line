/**
 * BAKİYE — bardak duvarı modeli (saf, kare fonksiyonu)
 *
 * Dünya birimi: bir bardak ağzı = CW. Duvar NC sütun × NR sıra; taban y = 0, yukarı negatif.
 * Canlı sistem: her sütunda tohumlu olaylar.
 *   - Servis: en alttaki bardak dolar (yeşil), aşağı düşer; sütun yerçekimiyle bir sıra iner.
 *   - Yükleme: gökten bir kart düşer, sütunun tepesine oturur ve boş bardağa döner.
 * Servis ve yükleme hızları zamanla dalgalanır: duvar hafifçe alçalıp yükselir ama hiç boşalmaz.
 */
import {ease, prog} from '../../system/motion';
import {rand} from '../../system/organic';

export const CW = 10;
export const PX = 13.6; // sütun aralığı: bardaklar arasında duvarın koyu içi görünür
export const PY = 16.6; // sıra aralığı (bardak 13 + 3,6 boşluk)
export const NC = 170;
export const NR = 42;

export const colX = (i: number) => (i - (NC - 1) / 2) * PX;
/** k. sıradaki (alttan 0) bardağın kapak üstü. */
export const slotTop = (k: number) => -(k + 1) * PY + 1.8;

export const SERVE = {turn: 6, fall: 26, settle: 12} as const; // servis: dolma, düşüş, sütunun inişi
export const LAND = {fall: 24, flip: 7} as const;

type ColEvents = {serve: number[]; load: number[]};

/** Sütun olayları (sistem sahnesinin yerel karesinde). */
const events = (i: number, from: number, to: number): ColEvents => {
  const serve: number[] = [];
  const load: number[] = [];
  let t = from - 60 + rand(`s${i}`) * 90;
  let n = 0;
  while (t < to) {
    serve.push(Math.round(t));
    t += 26 + rand(`s${i}-${n++}`) * 50;
  }
  let u = from - 50 + rand(`l${i}`) * 90;
  n = 0;
  while (u < to) {
    load.push(Math.round(u));
    // yükleme hızı zamanla ve sütundan sütuna yavaşça dalgalanır → duvarın üst çizgisi canlı
    const wave = 1 + 0.35 * Math.sin(u / 70 + i * 0.21);
    u += (26 + rand(`l${i}-${n++}`) * 50) * wave;
  }
  return {serve, load};
};

const cache = new Map<number, ColEvents>();
const ev = (i: number) => {
  let e = cache.get(i);
  if (!e) cache.set(i, (e = events(i, 0, 2400)));
  return e;
};

/** sx: yatay ölçek (kart → bardak dönüşü); fill: servis edilen bardağın dolma ilerlemesi. */
export type WallCup = {x: number; top: number; state: 'empty' | 'served'; fill: number; sx: number};
export type WallCard = {x: number; y: number; sx: number; rot: number};

/**
 * Sistem sahnesinin yerel karesi f için duvar durumu (dünya koordinatlarında). `live` = false ise duvar durağandır.
 * Yalnızca [c0, c1] sütunları hesaplanır (kamera dışı sütunlar atlanır).
 */
export const wallAt = (f: number, live: boolean, c0 = 0, c1 = NC - 1) => {
  const cups: WallCup[] = [];
  const cards: WallCard[] = [];
  for (let i = Math.max(0, c0); i <= Math.min(NC - 1, c1); i++) {
    const x = colX(i);
    if (!live) {
      for (let k = 0; k < NR; k++) cups.push({x, top: slotTop(k), state: 'empty', fill: 0, sx: 1});
      continue;
    }
    const {serve, load} = ev(i);
    // tamamlanan servisler ve etkin servis
    let done = 0;
    let active: number | null = null;
    for (const t of serve) {
      if (f >= t + SERVE.turn + SERVE.fall) done++;
      else if (f >= t) active = t;
    }
    const landed = load.filter((t) => f >= t + LAND.fall + LAND.flip).length;
    const count = NR + landed - done - (active !== null ? 1 : 0);
    // sütunun yerçekimiyle inişi (servis edilen bardağın boşalttığı sıra)
    const g = active !== null ? prog(f, active + SERVE.turn, SERVE.settle, ease.move) : 0;
    if (active !== null) {
      const turn = prog(f, active, SERVE.turn, ease.set);
      const drop = prog(f, active + SERVE.turn, SERVE.fall, ease.build);
      cups.push({x, top: slotTop(0) + drop * PY * 36, state: 'served', fill: turn, sx: 1});
    }
    const base = active !== null ? 1 - g : 0;
    for (let k = 0; k < count; k++) {
      cups.push({x, top: slotTop(k + base), state: 'empty', fill: 0, sx: 1});
    }
    // havadaki kartlar: hedef = o anki sütun tepesi
    for (const t of load) {
      if (f < t || f >= t + LAND.fall + LAND.flip) continue;
      const fall = prog(f, t, LAND.fall, ease.build);
      const flip = prog(f, t + LAND.fall, LAND.flip, ease.set);
      const target = slotTop(count + base) + 0.3 * PY;
      const y = target - (1 - fall) * PY * 22;
      // kart yerine oturur ve kendi ekseninde dönerek boş bardağa dönüşür
      if (flip < 0.5) cards.push({x, y, sx: 1 - flip * 2, rot: (rand(`r${i}${t}`) - 0.5) * 0.9 * (1 - fall)});
      else cups.push({x, top: target - 0.3 * PY, state: 'empty', fill: 0, sx: flip * 2 - 1});
    }
  }
  return {cups, cards};
};

/** Kamera: dünya → ekran. */
export type Cam = {s: number; fx: number; fy: number; sx: number; sy: number};
export const toScreen = (c: Cam, x: number, y: number): [number, number] => [(x - c.fx) * c.s + c.sx, (y - c.fy) * c.s + c.sy];
