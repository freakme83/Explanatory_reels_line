/**
 * BAKİYE — Manhattan (onaylı stil karesi; korunur)
 *
 * Hiç istenmeyen bardaklar iç içe altın yığınlar kurar (222 milyon sahnesi: `grow`), yığınlar gökdelenlere uzar
 * (`morph`): yığının kenar çizgileri (her bardağın ağzı) kat pencerelerine bölünür, tam 175 pencere yanar ve nehirde
 * yansır. Silüet tek bir SVG grubu: hem tam kadrajda hem finaldeki karo ızgarasında aynı çizim kullanılır.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {canvas, margin, misregister, type} from '../../system/tokens';
import {ease, lerp, mix, prog, smoothstep} from '../../system/motion';
import {rand} from '../../system/organic';
import {Fade, Line} from '../../system/type';
import {pal} from './palette';
import {SM} from './script';

const H = canvas.height;
const W = canvas.width;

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

export const GROUND = 1650;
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

export const SKYLINE: Building[] = SKYLINE_RAW.map((b) => ({...b, height: b.height * K, profile: (h: number) => b.profile(h / K)}));
export const STACK_RATIO = 0.62;

/** Hiç istenmeyen bardakların iç içe yığını: ağzı geniş bir sütun, dibi daralır; her bardak bir kenar çizgisi bırakır. */
const stackProfile =
  (b: Building): Profile =>
  (h) => {
    const top = b.height * STACK_RATIO;
    if (h > top) return 0;
    const wTop = stackHalfWidth(b);
    return h < 46 ? lerp(wTop * 0.74, wTop, h / 46) : wTop;
  };
export const stackHalfWidth = (b: Building) => Math.max(26, b.profile(Math.min(60, b.height)) * 0.78);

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
if (WIN.lit.size !== 175) throw new Error(`Yanan pencere sayısı ${WIN.lit.size} ≠ 175`);

/** Pencerelerin yanma sırası: soldan sağa ve aşağıdan yukarı hafif dağınık (ses olayları aynı sırayı kullanır). */
export const litOrder = [...WIN.lit].map((c) => ({c, t: SKYLINE[c.b].delay * 0.7 + (c.h / 900) * 0.25 + rand(`lo${c.b}${c.h}${c.dx}`) * 0.12})).sort((a, b) => a.t - b.t);

/**
 * Silüet grubu. morph(bi): 0 = altın yığın, 1 = bina. grow(bi): yığının oluşma oranı (0–1; yalnızca morph = 0 iken
 * anlamlı). lit: 0–1, yanan pencerelerin oranı (litOrder sırasıyla). water: nehir ve yansımalar.
 */
export const Skyline: React.FC<{morph: (bi: number) => number; grow?: (bi: number) => number; lit?: number; water?: number}> = ({morph, grow, lit = 1, water = 1}) => {
  const shapes: React.ReactNode[] = [];
  const lights: React.ReactNode[] = [];
  let reflections = '';
  const litSet = new Set(litOrder.slice(0, Math.round(lit * 175)).map((x) => x.c));
  SKYLINE.forEach((b, bi) => {
    const m = morph(bi);
    const g = grow ? grow(bi) : 1;
    if (g <= 0) return;
    const stack = stackProfile(b);
    const hTop = lerp(b.height * STACK_RATIO * g, b.height, m);
    const N = 160;
    const left: string[] = [];
    const right: string[] = [];
    for (let k = 0; k <= N; k++) {
      const hh = (k / N) * hTop;
      // yığından binaya: yükseklik ölçeklenir, profil iki biçim arasında
      const hb = (hh / hTop) * b.height;
      const hs = (hh / hTop) * b.height * STACK_RATIO * g;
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
        const hw = lerp(stack((hh / hTop) * b.height * STACK_RATIO * g), b.profile((hh / hTop) * b.height), m);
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
        if (c.b !== bi || !litSet.has(c)) return;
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
    <g>
      {shapes}
      {lights}
      {/* nehir: Manhattan'a geçişte aşağıdan yükselir */}
      {water > 0 ? <rect x={0} y={GROUND + (1 - water) * (H - GROUND)} width={W} height={water * (H - GROUND)} fill={pal.forestDeep} /> : null}
      {water >= 1 && reflections ? <path d={reflections} stroke={pal.gold} strokeWidth={2.4} opacity={0.55} /> : null}
    </g>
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

/* ================= Sahne: Manhattan ================= */

/** Yerel kareler script.ts → SM: yığınlar hemen uzamaya başlar; "175" ile pencereler yanar, "daire" ile tamamlanır. */
export const manhattanMorph = (f: number) => (bi: number) => prog(f, SM.morph + SKYLINE[bi].delay * 50, SM.morphDur, ease.move);

export const SceneManhattan: React.FC<{figureOut: number}> = ({figureOut}) => {
  const f = useCurrentFrame();
  const lit = prog(f, SM.lightFrom, SM.lightDur, ease.time);
  return (
    <AbsoluteFill style={{background: pal.paper}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Skyline morph={manhattanMorph(f)} lit={lit} water={prog(f, 0, 18, ease.set)} />
      </svg>
      <div style={{position: 'absolute', left: margin - 10, top: 270}}>
        <Line in={SM.figure} out={figureOut} role="figure">
          175
        </Line>
        <Fade in={SM.figure + 8} out={figureOut} style={{...type.word, fontSize: 104, color: pal.ink, marginTop: -6, marginLeft: 12}}>
          daire
        </Fade>
        <Fade in={SM.figure + 16} out={figureOut} style={{...type.unit, color: pal.green, marginTop: 22, marginLeft: 16}}>
          Manhattan
        </Fade>
      </div>
    </AbsoluteFill>
  );
};
