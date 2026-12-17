/**
 * ÖN ISITMA — sahneler. Her sahne filmin mutlak karesiyle çalışır (`useF(from)`); zamanlar script.ts'teki B'den.
 *
 * Isı dili (illustration/V60.tsx): sıcaklık = renk, düz kademeli bantlar. Değerler nitel; ölçüm değil.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {color} from '../../system/tokens';
import {ease, lerp, lerpScale, mix, prog, settle} from '../../system/motion';
import {blob, rand, smoothClosed} from '../../system/organic';
import {Aroma, Caffeine, WaterField, scatter, wiggle} from '../kola-v60/molecules';
import {COLD, PLASTIK, PORSELEN, SectionV60, heatColor, rIn, type Body, type Brew, type Heat} from './illustration/V60';
import {B} from './script';

export const W = 1080;
export const H = 1920;
const useF = (from: number) => useCurrentFrame() + from;

/* ---------------- ısı senaryoları (nitel) ---------------- */
const soft = (y: number, at: number, w = 3) => 1 / (1 + Math.exp(-(y - at) / w));
/** Isıtılmamış V60'ın duvarı döküş döküş: bantlar derinleşir ve yükselir, ama düzensiz kalır. */
const DOKUS_1: Heat = {surface: (y) => 0.1 + 0.55 * soft(y, 47), depth: (y) => 0.9 + 1.1 * soft(y, 47, 4), base: 0.03};
const DOKUS_2: Heat = {surface: (y) => 0.32 + 0.42 * soft(y, 32), depth: (y) => 1.5 + 1.2 * soft(y, 42, 7), base: 0.1};
const DOKUS_3: Heat = {surface: (y) => 0.5 + 0.3 * soft(y, 22), depth: (y) => 2.2 + 1.2 * soft(y, 40, 8), base: 0.16};
const PLASTIK_1: Heat = {surface: (y) => 0.12 + 0.74 * soft(y, 47), depth: () => 0.5, base: 0.05};
const ONISITMA: Heat = {surface: (y) => 0.72 + 0.06 * soft(y, 40), depth: () => 4.2, base: 0.3};
const genel = (depth: number, c = 0.66): Heat => ({surface: (y) => 0.1 + (c - 0.1) * soft(y, 47), depth: () => depth, base: 0.05});

const lerpHeat = (a: Heat, b: Heat, t: number): Heat =>
  t <= 0 ? a : t >= 1 ? b : {surface: (y) => lerp(a.surface(y), b.surface(y), t), depth: (y) => lerp(a.depth(y), b.depth(y), t), base: lerp(a.base, b.base, t)};

/** Kettle ağzı: kadraj kenarından gelen ince boyun; akış ucundan başlar. */
const Spout: React.FC<{x: number; y: number}> = ({x, y}) => {
  const d = `M ${x + 520} ${y - 300} Q ${x + 150} ${y - 160} ${x + 4} ${y - 6}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color.ink} strokeWidth={30} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#D8DCDA" strokeWidth={21} strokeLinecap="round" />
    </g>
  );
};

/* ================= Sahne 1–2 · dev kesit → duvar → döküşler ================= */

const BIG = {k: 9.4, ox: W / 2, oy: 760};
const FOCUS_Y = 40; // yakın kesitte ekran ortasına gelen derinlik (mm)
const CLOSE = {k: 25, x: 560, y: 960};
/** Dalışın hedefi: yataktaki bir tane (yakın kesitte ekran koordinatı). */
export const DIVE = {x: 200, y: 1400};

/** Bu karede duvarın ve sıvının durumu. */
const brewState = (F: number) => {
  const v = B.v60;
  let heat = lerpHeat(COLD, DOKUS_1, prog(F, 6, v.zoom - 6, ease.time));
  heat = lerpHeat(heat, DOKUS_2, prog(F, v.pour2, 40, ease.time));
  heat = lerpHeat(heat, DOKUS_3, prog(F, v.pour3, 40, ease.time));
  let liquid = lerp(53, 47, prog(F, 0, 60, ease.set));
  liquid = lerp(liquid, 30, prog(F, v.pour2, 24, ease.move));
  liquid = lerp(liquid, 22, prog(F, v.pour3, 24, ease.move));
  // sıvının ısısı: her döküşte taze sıcak su gelir, duvar ondan ısı çeker; kayıp her seferinde küçülür
  let t = lerp(0.9, 0.64, prog(F, v.isitiyor, v.bedeli + 24 - v.isitiyor, ease.time));
  const bump = (from: number, at: number, to: number) => lerp(lerp(from, 0.9, prog(F, at, 10)), to, prog(F, at + 10, 40, ease.time));
  if (F >= v.pour2) t = bump(t, v.pour2, 0.76);
  if (F >= v.pour3) t = bump(t, v.pour3, 0.82);
  return {heat, brew: {liquid, bed: 51, t} as Brew};
};

export const SceneV60: React.FC<{from: number}> = ({from}) => {
  const F = useF(from);
  const v = B.v60;
  const z = prog(F, v.zoom, v.zoomEnd - v.zoom, ease.zoom);
  const k = lerpScale(BIG.k, CLOSE.k, z);
  // odak: sağ duvarın FOCUS_Y derinliğindeki noktası; dev kesitteki yerinden yakın kesitteki yerine kayar
  const p0 = {x: BIG.ox + rIn(FOCUS_Y) * BIG.k, y: BIG.oy + FOCUS_Y * BIG.k};
  const px = lerp(p0.x, CLOSE.x, z);
  const py = lerp(p0.y, CLOSE.y, z);
  const ox = px - rIn(FOCUS_Y) * k;
  const oy = py - FOCUS_Y * k;
  const {heat, brew} = brewState(F);
  const dv = prog(F, v.dive, v.diveEnd - v.dive, ease.zoom);
  const s = lerpScale(1, 16, dv);
  const grain = prog(F, v.dive - 16, 16);
  return (
    <AbsoluteFill style={{background: color.paper, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${DIVE.x}px ${DIVE.y}px`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <SectionV60 id="v" k={k} ox={ox} oy={oy} left={heat} right={heat} brew={{...brew, stream: z < 1, streamTop: lerp(640, -400, z)}} handle={false} line={5} />
          <g transform={`translate(0 ${-z * 900})`}>{z < 1 ? <Spout x={BIG.ox} y={640} /> : null}</g>
          {grain > 0 ? <circle cx={DIVE.x} cy={DIVE.y} r={30 * grain} fill="#5F3C25" stroke={color.ink} strokeWidth={3} /> : null}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Dalış: parçacık sahnesi büyüyen bir dairenin içinden görünür. */
export const diveIris = (F: number) => {
  const v = B.v60;
  const d = prog(F, v.dive, v.diveEnd - v.dive, ease.zoom);
  return {r: lerpScale(18, 2300, d), done: d >= 1};
};

/* ================= Sahne 3–4 · parçacık → fincan ================= */

type Fam = 'asit' | 'kafein' | 'iri';
type Mode = 'serin' | 'sicak';
const FAMS: {f: Fam; n: number; reach: number; delay: number; dur: number}[] = [
  {f: 'asit', n: 44, reach: 1.15, delay: 0, dur: 34},
  {f: 'kafein', n: 24, reach: 0.8, delay: 16, dur: 48},
  {f: 'iri', n: 18, reach: 0.45, delay: 36, dur: 70},
];
/** Hız çarpanı (nitel): serinde hepsi yavaşlar, ama aynı ölçüde değil. */
const RATE: Record<Mode, Record<Fam, number>> = {sicak: {asit: 1, kafein: 1, iri: 1}, serin: {asit: 0.72, kafein: 0.55, iri: 0.34}};
const COFFEE = '#4A2C1B';

const Iri: React.FC<{x: number; y: number; r?: number; seed: string}> = ({x, y, r = 24, seed}) => (
  <path d={smoothClosed(blob(x, y, r, seed, 0.22, 9))} fill="#8A5A36" stroke={color.ink} strokeWidth={2.4} />
);

const PANEL: Record<Mode, {cy: number; y0: number; y1: number; bg: string; cup: {x: number; y: number}}> = {
  serin: {cy: 620, y0: 240, y1: 1000, bg: mix(heatColor(0.62), color.paper, 0.45), cup: {x: 400, y: 720}},
  sicak: {cy: 1400, y0: 1020, y1: 1780, bg: mix(heatColor(0.88), color.paper, 0.45), cup: {x: 680, y: 1340}},
};
const CUP_R = 240;

const ParticlePanel: React.FC<{F: number; mode: Mode}> = ({F, mode}) => {
  const P = PANEL[mode];
  const cx = 470;
  const cy = P.cy;
  const R = 200;
  const pp = B.part;
  const c = prog(F, pp.cup, pp.cupEnd - pp.cup, ease.move);
  const T0 = pp.flow - 8;
  const shape = blob(cx, cy, R, `pt${mode}`, 0.1, 11);
  const lift = -c * 820; // parçacık filtrede kalır: yukarı çekilir
  const cupX = P.cup.x;
  const cupY = P.cup.y;
  const mols: React.ReactNode[] = [];
  const stay: React.ReactNode[] = [];
  FAMS.forEach(({f, n, reach, delay, dur}) => {
    const rate = RATE[mode][f];
    for (let i = 0; i < n; i++) {
      const a = rand(`${f}a${i}`) * Math.PI * 2;
      const rin = R * (0.2 + rand(`${f}i${i}`) * 0.55);
      const rout = R * (1.18 + rand(`${f}d${i}`) * reach * 1.0);
      const depart = T0 + (delay + rand(`${f}s${i}`) * 120) / rate;
      const u = prog(F, depart, dur / rate, ease.time);
      const d = lerp(rin, rout, u);
      const [wx, wy] = wiggle(rand(`${f}w${i}`), F, 3 * (0.4 + u));
      let x = cx + Math.cos(a) * d * 1.05 + wx;
      let y = cy + Math.sin(a) * d * 0.92 + wy;
      const out = u > 0.5;
      if (out) {
        const ca = rand(`${mode}${f}ca${i}`) * Math.PI * 2;
        const cd = Math.sqrt(rand(`${mode}${f}cd${i}`)) * CUP_R * 0.82;
        x = lerp(x, cupX + Math.cos(ca) * cd, c);
        y = lerp(y, cupY + Math.sin(ca) * cd, c);
      } else y += lift;
      const key = `${f}${i}`;
      const el = f === 'asit' ? <Aroma key={key} x={x} y={y} r={14} seed={key} /> : f === 'kafein' ? <Caffeine key={key} x={x} y={y} r={18} rot={a} /> : <Iri key={key} x={x} y={y} seed={key} />;
      (out ? mols : stay).push(el);
    }
  });
  const pores = scatter(9, [cx - R * 0.6, cy - R * 0.55, cx + R * 0.6, cy + R * 0.55], `pr${mode}`);
  const wall = mix('#5F3C25', color.ink, 0.25);
  // pencere: önce panel dikdörtgeni, sonra fincanın ağzına daralan daire
  const icx = lerp(cx, cupX, c);
  const icy = lerp(cy, cupY, c);
  const ir = lerp(680, CUP_R, c);
  const rim = lerp(680 + 46, CUP_R + 46, c);
  const rect = {y0: lerp(P.y0, 0, c), y1: lerp(P.y1, H, c)};
  const id = `pp${mode}`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}r`}>
          <rect x={0} y={rect.y0} width={W} height={rect.y1 - rect.y0} />
        </clipPath>
        <clipPath id={`${id}c`}>
          <circle cx={icx} cy={icy} r={ir} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}r)`}>
        {c > 0 ? (
          <>
            <circle cx={icx + 9} cy={icy + 7} r={rim} fill={color.ink} opacity={0.16} />
            <circle cx={icx} cy={icy} r={rim} fill={color.ceramic} stroke={color.ink} strokeWidth={5} />
          </>
        ) : null}
        <g clipPath={`url(#${id}c)`}>
          <rect x={0} y={0} width={W} height={H} fill={mix(P.bg, COFFEE, c)} />
          <g transform={`translate(0 ${P.y0})`}>
            <WaterField frame={F} w={W} h={P.y1 - P.y0} count={520} seed={mode} />
          </g>
          <g transform={`translate(0 ${lift})`}>
            <path d={smoothClosed(shape)} fill={color.ink} opacity={0.18} transform="translate(9 7)" />
            <path d={smoothClosed(shape)} fill={wall} />
            {pores.map((p, i) => (
              <path key={i} d={smoothClosed(blob(p.x, p.y, 26 + p.s * 18, `po${mode}${i}`, 0.25, 7))} fill={mix(wall, '#2A170D', 0.4)} />
            ))}
          </g>
          {stay}
          <g transform={`translate(0 ${lift})`}>
            <path d={smoothClosed(shape)} fill="none" stroke={color.ink} strokeWidth={5} />
          </g>
          {mols}
        </g>
        {c > 0 ? <circle cx={icx} cy={icy} r={ir} fill="none" stroke={color.ink} strokeWidth={4} /> : null}
      </g>
    </g>
  );
};

export const SceneParticles: React.FC<{from: number}> = ({from}) => {
  const F = useF(from);
  const ex = prog(F, B.part.exit, 18, ease.exit);
  return (
    <AbsoluteFill style={{background: color.paper, overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translateX(${-ex * W}px)`}}>
        <ParticlePanel F={F} mode="serin" />
        <ParticlePanel F={F} mode="sicak" />
      </svg>
    </AbsoluteFill>
  );
};
/** Etiket konumları: parçacık panelinin köşesinden fincanın yanına. */
export const tempTagPos = (F: number, mode: Mode) => {
  const c = prog(F, B.part.cup, B.part.cupEnd - B.part.cup, ease.move);
  const ex = prog(F, B.part.exit, 18, ease.exit);
  const a = mode === 'serin' ? {x: 96, y: 262} : {x: 96, y: 1042};
  const b = mode === 'serin' ? {x: 720, y: 560} : {x: 96, y: 1610};
  return {x: lerp(a.x, b.x, c) - ex * W, y: lerp(a.y, b.y, c)};
};

/* ================= Sahne 5 · ekipmanlar ================= */

const CAM: Body = {wall: 3.6, plate: {r: 46, top: 92, bottom: 97, neck: 13}, rib: 1.6};
const METAL: Body = {wall: 1.0, plate: {r: 44, top: 93, bottom: 95, neck: 11.5}, rib: 1.6};

const Kabuk: React.FC<{d: string; inner: string; fill: string; warm: string}> = ({d, inner, fill, warm}) => (
  <g>
    <path d={d} fill={color.ink} opacity={0.16} transform="translate(9 7)" />
    <path d={d} fill={fill} />
    <path d={inner} fill={warm} />
    <path d={d} fill="none" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const FrenchPress: React.FC<{x: number; y: number; k: number; h: number}> = ({x, y, k, h: heat}) => {
  const w = 45;
  const h = 120;
  const t = 2.6;
  const rect = (x0: number, y0: number, x1: number, y1: number) => `M ${x + x0 * k} ${y + y0 * k} L ${x + x1 * k} ${y + y0 * k} L ${x + x1 * k} ${y + y1 * k} L ${x + x0 * k} ${y + y1 * k} Z`;
  const wall = (s: number) => rect(s * w, 0, s * (w + t), h);
  const skin = (s: number) => rect(s * w, 40, s * (w + t * 0.55 * heat), h);
  return (
    <g>
      <path d={rect(-w, 40, w, h)} fill={heatColor(0.66)} />
      {Array.from({length: 90}, (_, i) => (
        <circle key={i} cx={x + (rand(`fp${i}`) * 2 - 1) * (w - 3) * k} cy={y + (40 + rand(`fq${i}`) * 14) * k} r={(0.6 + rand(`fr${i}`)) * k} fill="#5F3C25" />
      ))}
      <Kabuk d={wall(-1)} inner={skin(-1)} fill={heatColor(0.04)} warm={heatColor(0.5)} />
      <Kabuk d={wall(1)} inner={skin(1)} fill={heatColor(0.04)} warm={heatColor(0.5)} />
      <path d={rect(-w - t - 1, h, w + t + 1, h + 4)} fill={color.ink} />
      <path d={rect(-w - t - 2, -6, w + t + 2, 0)} fill="#8C918F" stroke={color.ink} strokeWidth={3} />
      <path d={`M ${x} ${y - 30 * k} L ${x} ${y + 30 * k}`} stroke={color.ink} strokeWidth={5} />
      <circle cx={x} cy={y - 32 * k} r={4 * k} fill={color.ink} />
    </g>
  );
};
const Portafiltre: React.FC<{x: number; y: number; k: number; h: number}> = ({x, y, k, h: heat}) => {
  const P = (a: number, b: number) => `${x + a * k} ${y + b * k}`;
  const body = `M ${P(-38, 0)} L ${P(38, 0)} L ${P(34, 26)} Q ${P(30, 34)} ${P(14, 34)} L ${P(-14, 34)} Q ${P(-30, 34)} ${P(-34, 26)} Z`;
  const cavity = `M ${P(-31, 0)} L ${P(31, 0)} L ${P(28, 22)} Q ${P(25, 27)} ${P(12, 27)} L ${P(-12, 27)} Q ${P(-25, 27)} ${P(-28, 22)} Z`;
  const band = 8 * heat;
  return (
    <g>
      <path d={`M ${P(34, 14)} L ${P(110, 26)}`} stroke={color.ink} strokeWidth={13 * k * 0.9} strokeLinecap="round" />
      <path d={`M ${P(34, 14)} L ${P(110, 26)}`} stroke="#3B3532" strokeWidth={10 * k * 0.9} strokeLinecap="round" />
      <path d={body} fill={color.ink} opacity={0.16} transform="translate(9 7)" />
      <path d={body} fill={mix(heatColor(0.12), '#B9B6AE', 0.5)} />
      {band > 0.2 ? <path d={`M ${P(-38, 0)} L ${P(38, 0)} L ${P(38 - band * 0.15, band)} L ${P(-38 + band * 0.15, band)} Z`} fill={heatColor(0.42)} /> : null}
      <path d={body} fill="none" stroke={color.ink} strokeWidth={4} />
      <path d={cavity} fill="#3E2416" stroke={color.ink} strokeWidth={3} />
      <path d={`M ${P(-6, 34)} L ${P(-8, 44)} M ${P(6, 34)} L ${P(8, 44)}`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** Hücre konumları (etiketler Film.tsx'te aynı tablodan). */
export const GEAR_CELLS = [
  {x: 285, y: 330},
  {x: 795, y: 330},
  {x: 285, y: 790},
  {x: 795, y: 790},
  {x: 285, y: 1300},
  {x: 795, y: 1300},
] as const;
export const gearEnter = (F: number, i: number) => settle(F, B.gear.items + i * 6);
export const gearExit = (F: number) => prog(F, B.gear.exit, 16, ease.exit);

export const SceneGear: React.FC<{from: number}> = ({from}) => {
  const F = useF(from);
  const hk = prog(F, B.gear.items + 10, 60, ease.time);
  const k = 3.15;
  const brew = (t: number): Brew => ({liquid: 47, bed: 51, t});
  const els = [
    <SectionV60 key="e1" id="e1" k={k} ox={0} oy={0} b={PORSELEN} left={lerpHeat(COLD, genel(1.6), hk)} right={lerpHeat(COLD, genel(1.6), hk)} brew={brew(lerp(0.9, 0.64, hk))} handle={false} line={3.4} />,
    <SectionV60 key="e2" id="e2" k={k} ox={0} oy={0} b={CAM} left={lerpHeat(COLD, genel(1.2), hk)} right={lerpHeat(COLD, genel(1.2), hk)} brew={brew(lerp(0.9, 0.68, hk))} handle={false} line={3.4} />,
    <SectionV60 key="e3" id="e3" k={k} ox={0} oy={0} b={METAL} left={lerpHeat(COLD, genel(2.5, 0.78), hk)} right={lerpHeat(COLD, genel(2.5, 0.78), hk)} brew={brew(lerp(0.9, 0.74, hk))} handle={false} line={3.4} />,
    <SectionV60 key="e4" id="e4" k={k} ox={0} oy={0} b={PLASTIK} left={lerpHeat(COLD, PLASTIK_1, hk)} right={lerpHeat(COLD, PLASTIK_1, hk)} brew={brew(lerp(0.9, 0.76, hk))} handle={false} line={3.4} />,
    <FrenchPress key="e5" x={0} y={-10} k={2.3} h={hk} />,
    <Portafiltre key="e6" x={-55} y={120} k={3.2} h={hk} />,
  ];
  const ex = gearExit(F);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {els.map((el, i) => {
          const e = gearEnter(F, i);
          const c = GEAR_CELLS[i];
          return (
            <g key={i} transform={`translate(${c.x} ${c.y + (1 - e) * 1400 - ex * 1500})`}>
              {el}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ================= Sahne 6 · porselen ↔ plastik ================= */

type BrewS = {liquid: number; bed: number; t: number};
/** Sağ duvarın yakın kesiti: solda sıvı + yatak, ortada filtre/kaburga/duvar, sağda dış hava. */
const Panel: React.FC<{y0: number; h: number; heat: Heat; brew: BrewS; body?: Body; id: string; centerY: number; k?: number}> = ({y0, h, heat, brew, body, id, centerY, k = 25}) => {
  const ox = CLOSE.x - rIn(centerY) * k;
  const oy = y0 + h / 2 - centerY * k;
  return (
    <g>
      <defs>
        <clipPath id={`pn${id}`}>
          <rect x={0} y={y0} width={W} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#pn${id})`}>
        <rect x={0} y={y0} width={W} height={h} fill={color.paper} />
        <SectionV60 id={id} k={k} ox={ox} oy={oy} b={body ?? PORSELEN} left={heat} right={heat} brew={brew} handle={false} line={5} />
      </g>
    </g>
  );
};

export const matIn = (F: number) => settle(F, B.mat.start, true);
export const matExit = (F: number) => prog(F, B.mat.exit, 16, ease.exit);

export const SceneMaterial: React.FC<{from: number}> = ({from}) => {
  const F = useF(from);
  const hk = prog(F, B.mat.heat, 70, ease.time);
  const e = matIn(F);
  const ex = matExit(F);
  const y = (1 - e) * 1700 - ex * 1900;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translateY(${y}px)`}}>
        <Panel y0={250} h={700} heat={lerpHeat(COLD, DOKUS_1, hk)} brew={{liquid: 47, bed: 51, t: lerp(0.9, 0.64, hk)}} id="pa" centerY={46} />
        <Panel y0={970} h={700} heat={lerpHeat(COLD, PLASTIK_1, hk)} brew={{liquid: 47, bed: 51, t: lerp(0.9, 0.76, hk)}} body={PLASTIK} id="pb" centerY={46} />
        <line x1={0} x2={W} y1={960} y2={960} stroke={color.ink} strokeWidth={4} />
      </svg>
    </AbsoluteFill>
  );
};

/* ================= Sahne 7 · ön ısıtma → aynı döküş, bu kez ısıtılmış ================= */

/** Kamera: z = 0 dev kesit, z = 1 duvarın yakın kesiti (Sahne 2 ile aynı kadraj). */
const camera = (z: number) => {
  const k = lerpScale(BIG.k, CLOSE.k, z);
  const px = lerp(BIG.ox + rIn(FOCUS_Y) * BIG.k, CLOSE.x, z);
  const py = lerp(BIG.oy + FOCUS_Y * BIG.k, CLOSE.y, z);
  return {k, ox: px - rIn(FOCUS_Y) * k, oy: py - FOCUS_Y * k};
};

/** Sürahi: ön ısıtma suyu filtreden geçip buraya akar, sonra atılır. */
const Carafe: React.FC<{x: number; y: number; level: number; fill: string}> = ({x, y, level, fill}) => {
  const w = 330;
  const h = 300;
  const body = `M ${x - w / 2} ${y} L ${x + w / 2} ${y} L ${x + w / 2 + 20} ${y + h} L ${x - w / 2 - 20} ${y + h} Z`;
  const wy = y + h - level * (h - 40);
  return (
    <g>
      <path d={body} fill={color.ink} opacity={0.16} transform="translate(9 7)" />
      <path d={body} fill="#E4ECEF" />
      {level > 0.01 ? <path d={`M ${x - w / 2 - 20 * ((wy - y) / h)} ${wy} L ${x + w / 2 + 20 * ((wy - y) / h)} ${wy} L ${x + w / 2 + 20} ${y + h} L ${x - w / 2 - 20} ${y + h} Z`} fill={fill} /> : null}
      <path d={body} fill="none" stroke={color.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

export const SceneFinal: React.FC<{from: number}> = ({from}) => {
  const F = useF(from);
  const f = B.fin;
  const e = settle(F, f.start, true);
  const sp = prog(F, f.start + 4, 18, ease.set);
  const z = prog(F, f.push, 30, ease.zoom) - prog(F, f.pull, 32, ease.zoom);
  const cam = camera(z);
  const heat = lerpHeat(COLD, ONISITMA, prog(F, f.flow + 6, f.rinseEnd + 20 - f.flow, ease.time));
  // ön ısıtma suyu: filtreden geçer, uçtan sürahiye akar; akış durunca süzülüp biter
  const rinse = F < f.grounds;
  const rinsing = F >= f.flow && F < f.rinseEnd;
  const pool = rinse ? lerp(lerp(92, 74, prog(F, f.flow, 24, ease.set)), 92, prog(F, f.rinseEnd, 22, ease.set)) : 92;
  const drain = F >= f.flow + 10 && F < f.rinseEnd + 18;
  // sürahi: ısıtma suyuyla dolar ve atılır; geri çekilişte boş döner, demlenen kahve damlar
  const back = F >= f.pull;
  const carafeLevel = back ? prog(F, f.pull + 26, 60, ease.time) * 0.6 : prog(F, f.flow + 10, f.rinseEnd + 18 - f.flow - 10, ease.time) * 0.6;
  const carafeX = W / 2 + (back ? 1 - settle(F, f.pull + 8, true) : prog(F, f.carafeOut, 22, ease.exit)) * 1100;
  const brewDrip = F >= f.pull + 22;
  // kahve: yukarıdan dökülür, yatak oluşur
  const g = prog(F, f.grounds, 26, ease.set);
  const bed = F >= f.grounds ? lerp(88, 51, g) : undefined;
  // aynı döküş: duvar zaten ılık; sıvı neredeyse taze suyun rengini korur
  const brewing = F >= f.pour;
  const liquid = brewing ? lerp(lerp(92, 47, prog(F, f.pour, 30, ease.set)), 40, prog(F, f.pull, 110, ease.time)) : pool;
  const t = brewing ? lerp(0.9, 0.85, prog(F, f.pour + 10, 50, ease.time)) : 0.86;
  const tip = {x: cam.ox, y: cam.oy + 93 * cam.k};
  const falling = F >= f.grounds - 10 && F < f.grounds + 22;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(0 ${(1 - e) * 1500})`}>
          {(drain || brewDrip) && z < 0.05 ? <path d={`M ${tip.x - 5} ${tip.y} L ${tip.x - 4} 1880 L ${tip.x + 4} 1880 L ${tip.x + 5} ${tip.y} Z`} fill={brewDrip ? '#6B3E22' : heatColor(0.8)} stroke={color.ink} strokeWidth={2.5} /> : null}
          {z < 0.05 ? <Carafe x={carafeX} y={1712} level={carafeLevel} fill={back ? '#6B3E22' : heatColor(0.78)} /> : null}
          {falling && z < 0.05
            ? Array.from({length: 40}, (_, i) => {
                const u = (F - (f.grounds - 10) - rand(`fg${i}`) * 12) / 20;
                if (u < 0 || u > 1) return null;
                return <circle key={i} cx={W / 2 + (rand(`fx${i}`) - 0.5) * 220} cy={lerp(-60, 1180, u * u)} r={6 + rand(`fs${i}`) * 6} fill="#5F3C25" />;
              })
            : null}
          <SectionV60 id="fn" k={cam.k} ox={cam.ox} oy={cam.oy} left={heat} right={heat} brew={{liquid, bed, t, stream: (rinsing || brewing) && z < 0.98, streamTop: lerp(640, -400, z)}} handle={false} line={5} />
        </g>
        <g transform={`translate(${(1 - sp) * 700} ${-(1 - sp) * 400 - z * 900})`}>
          <Spout x={W / 2} y={640} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
