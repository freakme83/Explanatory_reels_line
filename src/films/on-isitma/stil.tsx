/**
 * ÖN ISITMA — stil kareleri (durağan; render değil). Her kare bir kritik sahnenin tek anıdır.
 * Kompozisyon `on-isitma-stil`: kare i = aşağıdaki listede i. sahne.
 * Bu kareler onaylanınca aynı bileşenler sahnelere taşınır.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {color, emphasis, margin, type} from '../../system/tokens';
import {mix} from '../../system/motion';
import {blob, rand, smoothClosed} from '../../system/organic';
import {Aroma, Caffeine, WaterField, scatter} from '../kola-v60/molecules';
import {ExteriorV60, PLASTIK, PORSELEN, SectionV60, heatColor, type Heat} from './illustration/V60';

const W = 1080;
const H = 1920;

const Tag: React.FC<{x: number; y: number; children: React.ReactNode; align?: 'left' | 'center'}> = ({x, y, children, align = 'center'}) => (
  <div
    style={{
      position: 'absolute',
      left: align === 'center' ? x - 300 : x,
      width: align === 'center' ? 600 : undefined,
      top: y,
      textAlign: align,
      ...type.unit,
      color: color.ink,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

const Statement: React.FC<{lines: React.ReactNode[]; top: number}> = ({lines, top}) => (
  <div style={{position: 'absolute', left: margin, top}}>
    {lines.map((l, i) => (
      <div key={i} style={{...type.statement, color: color.ink, whiteSpace: 'nowrap'}}>
        {l}
      </div>
    ))}
  </div>
);
const Em: React.FC<{children: React.ReactNode}> = ({children}) => <span style={emphasis}>{children}</span>;

/* ---------- ısı senaryoları (nitel; ölçüm değil) ---------- */
const soft = (y: number, at: number, w = 3) => 1 / (1 + Math.exp(-(y - at) / w));
const ISITILMAMIS_1: Heat = {surface: (y) => 0.1 + 0.55 * soft(y, 47), depth: (y) => 0.9 + 1.1 * soft(y, 47, 4), base: 0.03};
const ISITILMIS_1: Heat = {surface: (y) => 0.7 + 0.16 * soft(y, 47), depth: (y) => 4.2 + 1.0 * soft(y, 47, 6), base: 0.3};
const ISITILMAMIS_3: Heat = {surface: (y) => 0.5 + 0.3 * soft(y, 22), depth: (y) => 2.2 + 1.2 * soft(y, 40, 8), base: 0.16};
const ISITILMIS_3: Heat = {surface: (y) => 0.72 + 0.16 * soft(y, 22), depth: (y) => 4.6 + 0.8 * soft(y, 40, 8), base: 0.36};
const PORSELEN_1: Heat = {surface: (y) => 0.1 + 0.55 * soft(y, 47), depth: (y) => 0.9 + 1.1 * soft(y, 47, 4), base: 0.03};
const PLASTIK_1: Heat = {surface: (y) => 0.12 + 0.74 * soft(y, 47), depth: () => 0.5, base: 0.05};

/* ---------- 1 · Açılış A: iki dış görünüş ---------- */
/** Kettle ağzı: kadraj kenarından gelen ince boyun; akış ucundan başlar. */
const Spout: React.FC<{x: number; y: number; from: 'left' | 'right'}> = ({x, y, from}) => {
  const s = from === 'left' ? -1 : 1;
  const d = `M ${x + s * 520} ${y - 300} Q ${x + s * 150} ${y - 160} ${x + s * 4} ${y - 6}`;
  return (
    <g>
      <path d={d} fill="none" stroke={color.ink} strokeWidth={30} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#D8DCDA" strokeWidth={21} strokeLinecap="round" />
    </g>
  );
};
const Stream: React.FC<{x: number; y0: number; y1: number; t: number; w?: number}> = ({x, y0, y1, t, w = 10}) => (
  <path d={`M ${x - w} ${y0} L ${x - w * 0.7} ${y1} L ${x + w * 0.7} ${y1} L ${x + w} ${y0} Z`} fill={heatColor(t)} stroke={color.ink} strokeWidth={3} />
);

const AcilisA: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Stream x={286} y0={690} y1={1010} t={0.86} />
      <Stream x={794} y0={690} y1={1010} t={0.9} />
      <Spout x={286} y={690} from="left" />
      <Spout x={794} y={690} from="right" />
      <ExteriorV60 k={3.75} ox={286} oy={1000} inner={0.04} liquid={14} t={0.84} flip />
      <ExteriorV60 k={3.75} ox={794} oy={1000} inner={0.72} liquid={14} t={0.9} />
    </svg>
    <Statement top={290} lines={['Hangisi', <>suyuna <Em>ortak</Em>?</>]} />
  </AbsoluteFill>
);

/* ---------- 2 · Açılış B: tek dev kesit, ortadan ayrılmış ---------- */
const AcilisB: React.FC = () => {
  const k = 9.4;
  const ox = W / 2;
  const oy = 760;
  return (
    <AbsoluteFill style={{background: color.paper}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="ab-l">
            <rect x={-20} y={0} width={ox - 8 + 20} height={H} />
          </clipPath>
          <clipPath id="ab-r">
            <rect x={ox + 8} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <g clipPath="url(#ab-l)">
          <SectionV60 id="abl" k={k} ox={ox} oy={oy} left={ISITILMAMIS_1} right={ISITILMAMIS_1} brew={{liquid: 47, bed: 51, t: 0.8, stream: true, streamTop: 640}} handle={false} line={5} />
        </g>
        <g clipPath="url(#ab-r)">
          <SectionV60 id="abr" k={k} ox={ox} oy={oy} left={ISITILMIS_1} right={ISITILMIS_1} brew={{liquid: 47, bed: 51, t: 0.9, stream: true, streamTop: 640}} handle={false} line={5} />
        </g>
        <Spout x={ox} y={640} from="right" />
      </svg>
      <Statement top={290} lines={['Hangisi', <>suyuna <Em>ortak</Em>?</>]} />
    </AbsoluteFill>
  );
};

/* ---------- 3 · Kağıt üzerinde: ısı kapasitesi karşılaştırması ---------- */
const WATER = '#BCD2DE';
const Row: React.FC<{y: number; swatch: React.ReactNode; num: string; label: string}> = ({y, swatch, num, label}) => (
  <div style={{position: 'absolute', left: margin, top: y, display: 'flex', alignItems: 'center', gap: 36}}>
    <svg width={70} height={70}>
      {swatch}
    </svg>
    <div>
      <div style={{...type.word, fontSize: 118, color: color.ink, whiteSpace: 'nowrap'}}>
        {num}
        <span style={{...type.unit, fontSize: 44, marginLeft: 14}}>J/°C</span>
      </div>
      <div style={{...type.unit, fontSize: 38, color: color.inkSoft, marginTop: 8, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  </div>
);

const Kapasite: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <SectionV60 id="kap" k={6.4} ox={500} oy={300} brew={{liquid: 45, t: 0, plainFill: WATER}} plain={color.ceramic} dashed line={4.5} />
    </svg>
    <Row
      y={1010}
      num="≈ 298"
      label="porselen gövdenin tamamı · 350 g"
      swatch={<rect x={6} y={6} width={58} height={58} fill={color.ceramic} stroke={color.ink} strokeWidth={4} strokeDasharray="14 9" />}
    />
    <Row y={1250} num="≈ 251" label="ilk döküşün suyu · 60 g" swatch={<rect x={6} y={6} width={58} height={58} fill={WATER} stroke={color.ink} strokeWidth={3} />} />
  </AbsoluteFill>
);

/* ---------- 4–5–7 · Gerçek demleme: duvarın yakın kesiti, üstte/altta ---------- */
type BrewS = {liquid: number; bed: number; t: number};
/** Sağ duvarın yakın kesiti: solda sıvı + yatak, ortada filtre/kaburga/porselen, sağda dış hava. */
const Panel: React.FC<{y0: number; h: number; heat: Heat; brew: BrewS; body?: typeof PLASTIK; id: string; centerY: number}> = ({y0, h, heat, brew, body, id, centerY}) => {
  const k = 25;
  // görünür duvar ekranın ortasına gelsin: eksen sola kayar
  const ox = 560 - (58 - centerY * Math.tan(Math.PI / 6)) * k;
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

const Yakin: React.FC<{title?: string; a: Heat; b: Heat; brewA: BrewS; brewB: BrewS; tagA: string; tagB: string; bodyB?: typeof PLASTIK; centerY: number}> = ({
  title,
  a,
  b,
  brewA,
  brewB,
  tagA,
  tagB,
  bodyB,
  centerY,
}) => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Panel y0={250} h={700} heat={a} brew={brewA} id="pa" centerY={centerY} />
      <Panel y0={970} h={700} heat={b} brew={brewB} body={bodyB} id="pb" centerY={centerY} />
      <line x1={0} x2={W} y1={960} y2={960} stroke={color.ink} strokeWidth={4} />
    </svg>
    {title ? <Tag x={W - margin - 120} y={180}>{title}</Tag> : null}
    <Tag x={W - margin} y={880} align="left">
      <span style={{position: 'relative', left: -textW(tagA)}}>{tagA}</span>
    </Tag>
    <Tag x={W - margin} y={1600} align="left">
      <span style={{position: 'relative', left: -textW(tagB)}}>{tagB}</span>
    </Tag>
  </AbsoluteFill>
);
/** Etiketi sağa yaslamak için yaklaşık genişlik (unit: 42 px). */
const textW = (s: string) => s.length * 21;

/* ---------- 6 · Parçacık ölçeği: çözünme hızı ve bileşen kinetiği ---------- */
type Fam = 'asit' | 'kafein' | 'iri';
/** Dışarı çıkmış oranlar (nitel): sıcakta hepsi daha çok; serinde hepsi azalır ama aynı ölçüde değil. */
const OUT: Record<'serin' | 'sicak', Record<Fam, number>> = {
  sicak: {asit: 0.88, kafein: 0.72, iri: 0.4},
  serin: {asit: 0.62, kafein: 0.38, iri: 0.1},
};
const Iri: React.FC<{x: number; y: number; r?: number; seed: string}> = ({x, y, r = 24, seed}) => (
  <path d={smoothClosed(blob(x, y, r, seed, 0.22, 9))} fill="#8A5A36" stroke={color.ink} strokeWidth={2.4} />
);

const Particle: React.FC<{cy: number; mode: 'serin' | 'sicak'; bg: string}> = ({cy, mode, bg}) => {
  const cx = 470;
  const R = 200;
  const shape = blob(cx, cy, R, `pt${mode}`, 0.1, 11);
  const fams: {f: Fam; n: number; reach: number}[] = [
    {f: 'asit', n: 44, reach: 1.15},
    {f: 'kafein', n: 24, reach: 0.8},
    {f: 'iri', n: 18, reach: 0.4},
  ];
  const mols: React.ReactNode[] = [];
  fams.forEach(({f, n, reach}) => {
    const out = Math.round(n * OUT[mode][f]);
    for (let i = 0; i < n; i++) {
      const a = rand(`${f}a${i}`) * Math.PI * 2;
      const isOut = i < out;
      // dışarıdakiler: hızlı aile uzağa yayılmış; henüz çıkmamışlar yüzeyin hemen içinde, sırada
      const dist = isOut ? R * (1.18 + rand(`${f}d${i}`) * 1.0 * reach * (mode === 'sicak' ? 1 : 0.55)) : R * (0.2 + rand(`${f}i${i}`) * 0.55);
      const x = cx + Math.cos(a) * dist * 1.05;
      const y = cy + Math.sin(a) * dist * 0.92;
      if (y < cy - 350 || y > cy + 350 || x > W + 30 || x < -30) continue;
      const key = `${f}${i}`;
      if (f === 'asit') mols.push(<Aroma key={key} x={x} y={y} r={14} seed={key} />);
      else if (f === 'kafein') mols.push(<Caffeine key={key} x={x} y={y} r={18} rot={a} />);
      else mols.push(<Iri key={key} x={x} y={y} seed={key} />);
    }
  });
  const pores = scatter(9, [cx - R * 0.6, cy - R * 0.55, cx + R * 0.6, cy + R * 0.55], `pr${mode}`);
  const wall = mix('#5F3C25', color.ink, 0.25);
  return (
    <g>
      <rect x={0} y={cy - 380} width={W} height={760} fill={bg} />
      <g transform={`translate(0 ${cy - 380})`}>
        <WaterField frame={0} w={W} h={760} count={520} seed={mode} />
      </g>
      <path d={smoothClosed(shape)} fill={color.ink} opacity={0.18} transform="translate(9 7)" />
      <path d={smoothClosed(shape)} fill={wall} />
      {pores.map((p, i) => (
        <path key={i} d={smoothClosed(blob(p.x, p.y, 26 + p.s * 18, `po${mode}${i}`, 0.25, 7))} fill={mix(wall, '#2A170D', 0.4)} />
      ))}
      <path d={smoothClosed(shape)} fill="none" stroke={color.ink} strokeWidth={5} />
      {mols}
    </g>
  );
};

const Parcacik: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Particle cy={620} mode="serin" bg={mix(heatColor(0.62), color.paper, 0.45)} />
      <Particle cy={1400} mode="sicak" bg={mix(heatColor(0.88), color.paper, 0.45)} />
    </svg>
    <Tag x={margin} y={262} align="left">
      ısıtılmamış
    </Tag>
    <Tag x={margin} y={1042} align="left">
      ısıtılmış
    </Tag>
  </AbsoluteFill>
);

const FRAMES: React.FC[] = [
  AcilisA,
  AcilisB,
  Kapasite,
  () => <Yakin title="ilk döküş" centerY={46} a={ISITILMAMIS_1} b={ISITILMIS_1} brewA={{liquid: 47, bed: 51, t: 0.64}} brewB={{liquid: 47, bed: 51, t: 0.9}} tagA="ısıtılmamış" tagB="ısıtılmış" />,
  () => <Yakin title="üçüncü döküş" centerY={46} a={ISITILMAMIS_3} b={ISITILMIS_3} brewA={{liquid: 22, bed: 50, t: 0.82}} brewB={{liquid: 22, bed: 50, t: 0.9}} tagA="ısıtılmamış" tagB="ısıtılmış" />,
  Parcacik,
  () => <Yakin centerY={46} a={PORSELEN_1} b={PLASTIK_1} bodyB={PLASTIK} brewA={{liquid: 47, bed: 51, t: 0.64}} brewB={{liquid: 47, bed: 51, t: 0.76}} tagA="porselen" tagB="plastik" />,
];

export const STIL_KARE_SAYISI = FRAMES.length;

export const StilKareleri: React.FC = () => {
  const f = useCurrentFrame();
  const F = FRAMES[Math.min(FRAMES.length - 1, f)];
  return <F />;
};

