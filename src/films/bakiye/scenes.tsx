/**
 * BAKİYE — üç kritik sahne (stil kareleri bu bileşenlerden alınır; üretimde aynen kullanılır).
 * Kareler yerel (sahne başından); film zaman çizelgesine dış ses kaydından sonra bağlanır.
 *
 * 1 · Açılış: tek boş bardağın içinden hızla geri çekilen kamera; bardak, kadraja sığmayan bir duvarın tek tuğlası
 *     çıkar. Dipte minicik bir insan ölçeği verir. "1,7 milyar dolar" gökyüzüne oturur.
 * 2 · Sistem: duvar yakından, canlı. Alttan bardaklar servis edilip düşer, sütunlar yerçekimiyle iner; gökten
 *     kartlar yağar, tepeye oturup boş bardağa döner. Duvarın üst çizgisi dalgalanır ama duvar hiç boşalmaz.
 * 3 · Manhattan: hiç istenmeyen bardaklar altın yığınlara dönüşür; yığınlar gökdelenlere uzar. Kenar çizgileri
 *     kat pencerelerine bölünür; tam 175 pencere yanar.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {canvas, margin, misregister, type} from '../../system/tokens';
import {ease, lerp, lerpScale, mix, prog, smoothstep} from '../../system/motion';
import {rand} from '../../system/organic';
import {Fade, Line, Rich} from '../../system/type';
import {CUP_H, bodyPath, cardBandPath, cardPath, lidPath, sleevePath, strokeFor} from './cup';
import {CW, NC, NR, PX, PY, colX, slotTop, toScreen, wallAt, type Cam} from './wall';
import {pal} from './palette';

const W = canvas.width;
const H = canvas.height;

/* ================= Duvar katmanı ================= */

const WallLayer: React.FC<{cam: Cam; f: number; live: boolean}> = ({cam, f, live}) => {
  const w = CW * cam.s;
  // kamera dışı sütunları atla
  const c0 = Math.floor((-cam.sx / cam.s + cam.fx) / PX + (NC - 1) / 2) - 2;
  const c1 = Math.ceil(((W - cam.sx) / cam.s + cam.fx) / PX + (NC - 1) / 2) + 2;
  const {cups, cards} = wallAt(f, live, c0, c1);
  const {sw, dash} = strokeFor(w);
  let back = '';
  let body = '';
  let lid = '';
  let sleeve = '';
  const served: React.ReactNode[] = [];
  const yMin = -H;
  const yMax = 2 * H;
  for (const c of cups) {
    const [x, top] = toScreen(cam, c.x, c.top);
    if (top > yMax || top + CUP_H * w < yMin) continue;
    const cw = w * c.sx;
    if (c.state === 'served') {
      const fill = mix(pal.cup, pal.green, c.fill);
      served.push(
        <g key={`sv${c.x}`}>
          <path d={bodyPath(x, top, cw)} fill={fill} stroke={pal.ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d={lidPath(x, top, cw)} fill={pal.cup} stroke={pal.ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d={sleevePath(x, top, cw)} fill={mix(pal.cup, pal.forest, c.fill)} stroke={pal.ink} strokeWidth={sw * 0.8} />
        </g>,
      );
      continue;
    }
    // duvarın içi: bardak aralarındaki gölge (sütunun tepesini izler, sabit bir pano değil)
    if (c.sx === 1) back += `M${(x - (PX / 2) * cam.s).toFixed(1)} ${(top - 1.8 * cam.s).toFixed(1)}h${(PX * cam.s).toFixed(1)}v${(PY * cam.s).toFixed(1)}h${(-PX * cam.s).toFixed(1)}Z`;
    body += bodyPath(x, top, cw);
    lid += lidPath(x, top, cw);
    sleeve += sleevePath(x, top, cw);
  }
  let cardD = '';
  let bandD = '';
  for (const k of cards) {
    const [x, y] = toScreen(cam, k.x, k.y);
    if (y < -200 || y > H + 200) continue;
    const cw = w * 1.05;
    cardD += cardPath(x, y, cw * k.sx, k.rot);
    bandD += cardBandPath(x, y, cw * k.sx, k.rot);
  }
  const o = {x: misregister.x * Math.min(1, w / 60), y: misregister.y * Math.min(1, w / 60)};
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <path d={back} fill={pal.forest} transform={`translate(${o.x} ${o.y})`} />
      <path d={back} fill={pal.forest} />
      <path d={body} fill={pal.cup} />
      <path d={lid} fill={pal.cup} />
      <path d={sleeve} fill={pal.cream} />
      <path d={body} fill="none" stroke={pal.ink} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      <path d={lid} fill="none" stroke={pal.ink} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      <path d={sleeve} fill="none" stroke={pal.ink} strokeWidth={sw * 0.7} strokeDasharray={dash} />
      {served}
      <path d={cardD} fill={pal.gold} stroke={pal.ink} strokeWidth={Math.max(1, sw)} strokeLinejoin="round" />
      <path d={bandD} fill={pal.green} />
    </svg>
  );
};

/* ================= İnsan (ölçek) ================= */

/** Duvarın dibinde duran ve yukarı bakan kişi. (x, y) = ayak ucu, h = boy (ekran px). */
const Person: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => {
  const u = h / 100;
  const head = {cx: x + 3 * u, cy: y - 90 * u, r: 9 * u};
  const bodyD =
    `M${x - 10 * u} ${y - 78 * u}Q${x + 2 * u} ${y - 82 * u} ${x + 12 * u} ${y - 78 * u}` +
    `L${x + 14 * u} ${y - 42 * u}L${x + 9 * u} ${y - 41 * u}L${x + 8 * u} ${y}L${x + 1 * u} ${y}L${x} ${y - 38 * u}` +
    `L${x - 2 * u} ${y}L${x - 9 * u} ${y}L${x - 9 * u} ${y - 41 * u}L${x - 13 * u} ${y - 42 * u}Z`;
  return (
    <g>
      <circle cx={head.cx} cy={head.cy} r={head.r} fill={pal.ink} />
      <path d={bodyD} fill={pal.ink} />
    </g>
  );
};

/* ================= 1 · Açılış ================= */

/** Yerel kareler. Kanca ilk karede okunur; kamera "Starbucks" ile geri çekilir; rakam "1,7 milyar" ile oturur. */
export const S1 = {hookOut: 26, zoomIn: 18, zoomDur: 84, figure: 112, total: 200} as const;

/** Odak bardağı: en üst sıra, ortanın biraz solu (gökyüzü kancaya yer bırakır). */
const FOCAL = {col: 78, row: NR - 1};
const FINAL_BASE = 1570; // son kadrajda duvarın tabanı (ekran y)

export const openingCam = (f: number): Cam => {
  const t = prog(f, S1.zoomIn, S1.zoomDur, ease.zoom);
  const fx = colX(FOCAL.col);
  const fy = slotTop(FOCAL.row) + (CUP_H * CW) / 2;
  const s = lerpScale(44, 1, t);
  // son kadrajda odak bardağı kendi doğal yerinde: duvar ortalı, tabanı FINAL_BASE'de
  const end = {x: fx + W / 2, y: fy + FINAL_BASE};
  return {s, fx, fy, sx: lerp(W / 2 + 10, end.x, t), sy: lerp(1240, end.y, t)};
};

export const SceneOpening: React.FC = () => {
  const f = useCurrentFrame();
  const cam = openingCam(f);
  const [px, py] = toScreen(cam, -205, 0);
  const shadowY = toScreen(cam, 0, 0)[1];
  return (
    <AbsoluteFill style={{background: pal.paper}}>
      {/* zemin gölgesi: duvarın ağırlığı */}
      <div style={{position: 'absolute', left: 0, right: 0, top: shadowY, height: Math.max(0, 10 * cam.s), background: pal.forestDeep, opacity: 0.16}} />
      <WallLayer cam={cam} f={f} live={false} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Person x={px} y={py} h={70 * cam.s} />
      </svg>
      <div style={{position: 'absolute', left: margin, top: 300}}>
        <Line in={-22} out={S1.hookOut} role="statement">
          <Rich text="Tuhaf ama *gerçek*." />
        </Line>
      </div>
      <div style={{position: 'absolute', left: margin - 10, top: 290}}>
        <Line in={S1.figure} out={S1.total + 40} role="figure">
          1,7
        </Line>
        <Fade in={S1.figure + 8} out={S1.total + 40} style={{...type.word, fontSize: 104, color: pal.ink, marginTop: -6, marginLeft: 12}}>
          milyar dolar
        </Fade>
        <Fade in={S1.figure + 16} out={S1.total + 40} style={{...type.unit, color: pal.green, marginTop: 22, marginLeft: 16}}>
          henüz servis edilmemiş ürün
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/* ================= 2 · Canlı sistem ================= */

/**
 * Kamera koreografisi (yerel kareler): tepe → (kırbaç) → dip → geri çekilme.
 *   "para yüklüyor": kartlar tepeye yağar · "kahvesini alırken": dibe iniş, servis · "yeniden para yüklüyor" ve
 *   "sürekli finansman": geri çekilme, iki akış ve sabit kalan duvar birlikte görünür.
 */
export const S2 = {top: 0, whip: 96, whipDur: 22, pull: 176, pullDur: 60, total: 300} as const;

const TOP_Y = slotTop(NR - 1);
export const systemCam = (f: number): Cam => {
  const whip = prog(f, S2.whip, S2.whipDur, ease.snap);
  const pull = prog(f, S2.pull, S2.pullDur, ease.zoom);
  const near = 4.4;
  const s = lerpScale(near, 1.22, pull);
  // yakın planda odak tepeden dibe kayar; geri çekilmede duvarın ortası kadrajın ortasına gelir
  const fyNear = lerp(TOP_Y + 4 * PY, -2 * PY, whip);
  const syNear = lerp(1020, 1240, whip);
  const fy = lerp(fyNear, TOP_Y / 2, pull);
  const sy = lerp(syNear, 1080, pull);
  return {s, fx: colX(86) + PX / 2, fy, sx: W / 2, sy};
};

export const SceneSystem: React.FC = () => {
  const f = useCurrentFrame();
  const cam = systemCam(f);
  // hız çizgileri: düşen kartların izleri (yalnızca düşerken)
  return (
    <AbsoluteFill style={{background: pal.paper}}>
      <SpeedLines cam={cam} f={f} />
      <WallLayer cam={cam} f={f + 400} live />
    </AbsoluteFill>
  );
};

/** Düşen kartların ve servis edilen bardakların arkasındaki kısa mürekkep izleri. */
const SpeedLines: React.FC<{cam: Cam; f: number}> = ({cam, f}) => {
  const {cards, cups} = wallAt(f + 400, true, 40, 132);
  const w = CW * cam.s;
  let d = '';
  for (const k of cards) {
    const [x, y] = toScreen(cam, k.x, k.y);
    if (y < 0) continue;
    for (const dx of [-0.28, 0, 0.28]) d += `M${(x + dx * w).toFixed(1)} ${(y - w * 0.55).toFixed(1)}v${(-w * (0.9 + Math.abs(dx) * 1.4)).toFixed(1)}`;
  }
  for (const c of cups) {
    if (c.state !== 'served' || c.top <= slotTop(0) + 1) continue;
    const [x, top] = toScreen(cam, c.x, c.top);
    for (const dx of [-0.22, 0.22]) d += `M${(x + dx * w).toFixed(1)} ${(top - 0.1 * w).toFixed(1)}v${(-w * 0.8).toFixed(1)}`;
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <path d={d} stroke={pal.ink} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />
    </svg>
  );
};

/* ================= 3 · Manhattan ================= */

type Profile = (h: number) => number; // yükseklik (px) → yarı genişlik (px); 0 = yok
type Building = {x: number; height: number; profile: Profile; delay: number; crown?: 'chrysler' | 'empire'};

const steps =
  (rows: ReadonlyArray<readonly [number, number]>): Profile =>
  (h) => {
    for (const [until, hw] of rows) if (h <= until) return hw;
    return 0;
  };
const taper =
  (h0: number, h1: number, w0: number, w1: number): Profile =>
  (h) =>
    lerp(w0, w1, Math.min(1, Math.max(0, (h - h0) / (h1 - h0))));

const GROUND = 1650;
const K = 0.84; // silüet ölçeği (gökyüzü metne yer bırakır)

/** Tanınabilir silüet: soldan sağa One WTC, Empire State, Chrysler, 432 Park; aralarda alçak bloklar. */
const SKYLINE_RAW: Building[] = [
  {x: 60, height: 430, profile: steps([[430, 52]]), delay: 0.05},
  {x: 175, height: 1010, delay: 0.0, profile: (h) => (h <= 60 ? 80 : h <= 860 ? taper(60, 860, 74, 40)(h) : h <= 1010 ? 3 : 0)},
  {x: 305, height: 520, profile: steps([[470, 50], [520, 34]]), delay: 0.12},
  {x: 395, height: 380, profile: steps([[380, 44]]), delay: 0.2},
  {
    x: 520, height: 1000, delay: 0.25, crown: 'empire',
    profile: (h) => (h <= 110 ? 116 : h <= 600 ? 86 : h <= 660 ? 66 : h <= 720 ? 48 : h <= 770 ? 34 : h <= 880 ? taper(770, 880, 14, 4)(h) : h <= 1000 ? 2 : 0),
  },
  {x: 650, height: 470, profile: steps([[430, 48], [470, 30]]), delay: 0.35},
  {
    x: 795, height: 900, delay: 0.45, crown: 'chrysler',
    profile: (h) => (h <= 430 ? 72 : h <= 520 ? 56 : h <= 560 ? 48 : h <= 720 ? taper(560, 720, 44, 9)(h) : h <= 900 ? taper(720, 900, 5, 1)(h) : 0),
  },
  {x: 905, height: 420, profile: steps([[420, 40]]), delay: 0.55},
  {x: 1005, height: 1060, profile: steps([[1060, 34]]), delay: 0.62},
];

const SKYLINE: Building[] = SKYLINE_RAW.map((b) => ({...b, height: b.height * K, profile: (h: number) => b.profile(h / K)}));

/** Hiç istenmeyen bardakların iç içe yığını: ağzı geniş bir sütun, dibi daralır; her bardak bir kenar çizgisi bırakır. */
const stackProfile =
  (b: Building): Profile =>
  (h) => {
    const top = b.height * 0.62;
    if (h > top) return 0;
    const wTop = Math.max(26, b.profile(Math.min(60, b.height)) * 0.78);
    return h < 46 ? lerp(wTop * 0.74, wTop, h / 46) : wTop;
  };

/** 175 yanan pencere: tüm binaların kat ızgarasından tohumlu seçilir. */
const FLOOR = 24;
const windowGrid = () => {
  const cells: {b: number; h: number; dx: number}[] = [];
  SKYLINE.forEach((b, bi) => {
    for (let h = 40; h < b.height - 30; h += FLOOR) {
      const hw = b.profile(h + 12);
      if (hw < 20) continue;
      const n = Math.floor((hw * 2 - 14) / 17);
      for (let k = 0; k < n; k++) cells.push({b: bi, h, dx: -((n - 1) * 17) / 2 + k * 17});
    }
  });
  const ranked = cells.map((c, i) => ({c, r: rand(`win${i}`)})).sort((a, z) => a.r - z.r);
  return {all: cells, lit: new Set(ranked.slice(0, 175).map((x) => x.c))};
};
const WIN = windowGrid();

export const S3 = {morph: 10, morphDur: 120, figure: 96, total: 220} as const;

export const SceneManhattan: React.FC = () => {
  const f = useCurrentFrame();
  const shapes: React.ReactNode[] = [];
  const lights: React.ReactNode[] = [];
  let reflections = '';
  SKYLINE.forEach((b, bi) => {
    const m = prog(f, S3.morph + b.delay * 70, S3.morphDur * 0.55, ease.move);
    const stack = stackProfile(b);
    const hTop = lerp(b.height * 0.62, b.height, m);
    const N = 160;
    const left: string[] = [];
    const right: string[] = [];
    for (let k = 0; k <= N; k++) {
      const hh = (k / N) * hTop;
      // yığından binaya: yükseklik ölçeklenir, profil iki biçim arasında
      const hb = (hh / hTop) * b.height;
      const hs = (hh / hTop) * b.height * 0.62;
      const hw = lerp(stack(hs), b.profile(hb), m);
      left.push(`${(b.x - hw).toFixed(1)} ${(GROUND - hh).toFixed(1)}`);
      right.unshift(`${(b.x + hw).toFixed(1)} ${(GROUND - hh).toFixed(1)}`);
    }
    const d = `M${left.join('L')}L${right.join('L')}Z`;
    const fill = mix(pal.gold, pal.forest, m);
    const shadow = mix(pal.goldDeep, pal.forestDeep, m);
    // yığının kenar çizgileri (her iç içe bardağın ağzı) incelir; yerini kat pencereleri alır
    const rimW = lerp(2.6, 0, smoothstep(0.25, 0.7, m));
    const rims: string[] = [];
    if (rimW > 0.05) {
      for (let hh = 46; hh < hTop - 6; hh += 22) {
        const hw = lerp(stack((hh / hTop) * b.height * 0.62), b.profile((hh / hTop) * b.height), m);
        rims.push(`M${(b.x - hw).toFixed(1)} ${(GROUND - hh).toFixed(1)}Q${b.x} ${(GROUND - hh + 7).toFixed(1)} ${(b.x + hw).toFixed(1)} ${(GROUND - hh).toFixed(1)}`);
      }
    }
    shapes.push(
      <g key={bi}>
        <path d={d} fill={shadow} transform={`translate(${misregister.x} ${misregister.y})`} />
        <path d={d} fill={fill} stroke={pal.ink} strokeWidth={2.6} strokeLinejoin="round" />
        {rims.length ? <path d={rims.join('')} fill="none" stroke={pal.ink} strokeWidth={rimW} /> : null}
        {b.crown === 'chrysler' && m > 0.5 ? <ChryslerCrown x={b.x} k={smoothstep(0.5, 0.95, m)} /> : null}
      </g>,
    );
    // pencereler: ekrandaki boyutları binanın oluşumundan türetilir (opaklık yok)
    const ws = smoothstep(0.55, 1, m);
    if (ws > 0) {
      WIN.all.forEach((c) => {
        if (c.b !== bi || !WIN.lit.has(c)) return;
        const wx = 9 * ws;
        const wy = 12 * ws;
        lights.push(<rect key={`${bi}-${c.h}-${c.dx}`} x={b.x + c.dx - wx / 2} y={GROUND - c.h - 6 - wy / 2} width={wx} height={wy} fill={pal.goldPale} />);
        // nehir yüzeyinde yansıma: aşağıda, sıkışık ve kısa yatay çizgiler
        const ry = GROUND + 18 + c.h * 0.3;
        if (ry < H - 40) reflections += `M${(b.x + c.dx - wx * 0.9).toFixed(1)} ${ry.toFixed(1)}h${(wx * 1.8).toFixed(1)}`;
      });
    }
  });
  return (
    <AbsoluteFill style={{background: pal.paper}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {shapes}
        {lights}
        <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={pal.forestDeep} />
        <path d={reflections} stroke={pal.gold} strokeWidth={2.4} opacity={0.55} />
      </svg>
      <div style={{position: 'absolute', left: margin - 10, top: 270}}>
        <Line in={S3.figure} out={S3.total + 40} role="figure">
          175
        </Line>
        <Fade in={S3.figure + 8} out={S3.total + 40} style={{...type.word, fontSize: 104, color: pal.ink, marginTop: -6, marginLeft: 12}}>
          daire
        </Fade>
        <Fade in={S3.figure + 16} out={S3.total + 40} style={{...type.unit, color: pal.green, marginTop: 22, marginLeft: 16}}>
          Manhattan
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/** Chrysler'in kademeli kemerleri ve üçgen pencereleri. */
const ChryslerCrown: React.FC<{x: number; k: number}> = ({x, k}) => {
  const arcs: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const y = GROUND - (568 + i * 30) * K;
    const r = (40 - i * 7) * k;
    if (r < 2) continue;
    arcs.push(<path key={i} d={`M${x - r} ${y}A${r} ${r * 1.15} 0 0 1 ${x + r} ${y}`} fill="none" stroke={pal.goldPale} strokeWidth={2.4} />);
    for (let j = -2; j <= 2; j++) {
      const a = (j / 3) * (Math.PI / 2.2);
      const tx = x + Math.sin(a) * r * 0.7;
      const ty = y - Math.cos(a) * r * 0.75;
      const s = 4.5 * k;
      arcs.push(<path key={`${i}${j}`} d={`M${tx - s / 2} ${ty + s}L${tx} ${ty - s}L${tx + s / 2} ${ty + s}Z`} fill={pal.goldPale} />);
    }
  }
  return <g>{arcs}</g>;
};
