/**
 * BAKİYE — bardak duvarı modeli (saf, kare fonksiyonu)
 *
 * Dünya birimi: bir bardak ağzı = CW. Duvar NC sütun × NR sıra; taban y = 0, yukarı negatif.
 * Canlı sistem (yerel kare 0'dan LIVE_END'e kadar; öncesinde ve sonrasında duvar durağan):
 *   - Servis: en alttaki bardak dolar (yeşil), aşağı düşer; sütun yerçekimiyle bir sıra iner.
 *   - Yükleme: gökten bir kart düşer, sütunun tepesine oturur ve dönerek boş bardağa dönüşür.
 * Servis ve yükleme hızları zamanla dalgalanır: duvar hafifçe alçalıp yükselir ama hiç boşalmaz.
 * Altın bardaklar: duvar durduktan sonra seçilen bazı bardaklar altına döner ve duvardan ayrılır (sahne çizer).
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

export const SERVE = {turn: 6, fall: 26, settle: 12} as const;
export const LAND = {fall: 24, flip: 7} as const;
/** Canlı sistemin süresi (yerel kare): bundan sonra yeni olay başlamaz, duvar yerine oturur. */
export const LIVE_END = 300;

type ColEvents = {serve: number[]; load: number[]};

const events = (i: number): ColEvents => {
  const serve: number[] = [];
  const load: number[] = [];
  let t = rand(`s${i}`) * 60;
  let n = 0;
  while (t < LIVE_END) {
    serve.push(Math.round(t));
    t += 26 + rand(`s${i}-${n++}`) * 50;
  }
  let u = 4 + rand(`l${i}`) * 50;
  n = 0;
  while (u < LIVE_END) {
    load.push(Math.round(u));
    // yükleme hızı zamanla ve sütundan sütuna yavaşça dalgalanır → duvarın üst çizgisi canlı
    const wave = 1 + 0.35 * Math.sin(u / 70 + i * 0.21);
    u += (26 + rand(`l${i}-${n++}`) * 50) * wave;
  }
  return {serve, load};
};

const cache = new Map<number, ColEvents>();
export const ev = (i: number) => {
  let e = cache.get(i);
  if (!e) cache.set(i, (e = events(i)));
  return e;
};

/** sx: yatay ölçek (kart → bardak dönüşü); fill: servis/altın ilerlemesi; k: sütundaki sıra (durağan duvarda). */
export type WallCup = {x: number; top: number; state: 'empty' | 'served' | 'gold' | 'hole'; fill: number; sx: number; col: number; k: number};
export type WallCard = {x: number; y: number; sx: number; rot: number};

/** Altın bardak: (sütun, sıra) → altına dönüş karesi ve duvardan ayrılış karesi (yerel). */
export type GoldPick = {col: number; k: number; turn: number; leave: number};

/** Durağan duvarda bir sütunun bardak sayısı (canlı dönem bittikten sonra). */
export const settledCount = (i: number) => {
  const {serve, load} = ev(i);
  return NR + load.length - serve.length;
};

/**
 * Yerel kare f için duvar durumu (dünya koordinatları). Yalnızca [c0, c1] sütunları hesaplanır.
 * `gold`: altına dönen bardaklar; ayrılış karesinden sonra yerleri boş kalır.
 */
export const wallAt = (f: number, c0 = 0, c1 = NC - 1, gold?: ReadonlyMap<string, GoldPick>) => {
  const cups: WallCup[] = [];
  const cards: WallCard[] = [];
  for (let i = Math.max(0, c0); i <= Math.min(NC - 1, c1); i++) {
    const x = colX(i);
    const {serve, load} = ev(i);
    let done = 0;
    let active: number | null = null;
    for (const t of serve) {
      if (f >= t + SERVE.turn + SERVE.fall) done++;
      else if (f >= t) active = t;
    }
    const landed = load.filter((t) => f >= t + LAND.fall + LAND.flip).length;
    const count = NR + landed - done - (active !== null ? 1 : 0);
    const g = active !== null ? prog(f, active + SERVE.turn, SERVE.settle, ease.move) : 0;
    if (active !== null) {
      const turn = prog(f, active, SERVE.turn, ease.set);
      const drop = prog(f, active + SERVE.turn, SERVE.fall, ease.build);
      cups.push({x, top: slotTop(0) + drop * PY * 36, state: 'served', fill: turn, sx: 1, col: i, k: -1});
    }
    const base = active !== null ? 1 - g : 0;
    for (let k = 0; k < count; k++) {
      const gp = gold?.get(`${i}:${k}`);
      // ayrılan bardağın yeri boş kalır: duvarın koyu içi görünür
      if (gp && f >= gp.leave) {
        cups.push({x, top: slotTop(k + base), state: 'hole', fill: 0, sx: 1, col: i, k});
        continue;
      }
      const fill = gp ? prog(f, gp.turn, 10, ease.set) : 0;
      cups.push({x, top: slotTop(k + base), state: fill > 0 ? 'gold' : 'empty', fill, sx: 1, col: i, k});
    }
    for (const t of load) {
      if (f < t || f >= t + LAND.fall + LAND.flip) continue;
      const fall = prog(f, t, LAND.fall, ease.build);
      const flip = prog(f, t + LAND.fall, LAND.flip, ease.set);
      const target = slotTop(count + base) + 0.3 * PY;
      const y = target - (1 - fall) * PY * 22;
      if (flip < 0.5) cards.push({x, y, sx: 1 - flip * 2, rot: (rand(`r${i}${t}`) - 0.5) * 0.9 * (1 - fall)});
      else cups.push({x, top: target - 0.3 * PY, state: 'empty', fill: 0, sx: flip * 2 - 1, col: i, k: count});
    }
  }
  return {cups, cards};
};

/** Kartların oturduğu ve bardakların servis edildiği kareler (ses tasarımı için), [c0, c1] sütunlarında. */
export const eventFrames = (c0: number, c1: number) => {
  const lands: number[] = [];
  const serves: number[] = [];
  for (let i = c0; i <= c1; i++) {
    const {serve, load} = ev(i);
    load.forEach((t) => lands.push(t + LAND.fall));
    serve.forEach((t) => serves.push(t));
  }
  return {lands: lands.sort((a, b) => a - b), serves: serves.sort((a, b) => a - b)};
};

/**
 * Kamera: dünya → ekran, isteğe bağlı hafif perspektif (alttan bakış): duvarın tabanından (baseY) yukarı çıktıkça
 * her şey ufuk noktasına (vx) doğru küçülür; duvar izleyicinin üstüne eğilir.
 */
export type Cam = {s: number; fx: number; fy: number; sx: number; sy: number; p: number; vx: number};
export const baseY = (c: Cam) => (0 - c.fy) * c.s + c.sy;
export const kAt = (c: Cam, y: number) => 1 / (1 + (c.p * Math.max(0, baseY(c) - y)) / 1920);
export const toScreen = (c: Cam, x: number, y: number): [number, number] => {
  const X = (x - c.fx) * c.s + c.sx;
  const Y = (y - c.fy) * c.s + c.sy;
  if (c.p === 0) return [X, Y];
  const k = kAt(c, Y);
  const b = baseY(c);
  return [c.vx + (X - c.vx) * k, b - (b - Y) * k];
};
