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
import {ExteriorV60, PLASTIK, PORSELEN, SectionV60, heatColor, type Body, type Heat} from './illustration/V60';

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
/** Aynı, ısıtılmamış V60'ın duvarı: döküş döküş ısınır; bantlar derinleşir ve yükselir, ama düzensiz kalır. */
const DOKUS_1: Heat = {surface: (y) => 0.1 + 0.55 * soft(y, 47), depth: (y) => 0.9 + 1.1 * soft(y, 47, 4), base: 0.03};
const DOKUS_2: Heat = {surface: (y) => 0.32 + 0.42 * soft(y, 32), depth: (y) => 1.5 + 1.2 * soft(y, 42, 7), base: 0.1};
const DOKUS_3: Heat = {surface: (y) => 0.5 + 0.3 * soft(y, 22), depth: (y) => 2.2 + 1.2 * soft(y, 40, 8), base: 0.16};
const PORSELEN_1: Heat = DOKUS_1;
const PLASTIK_1: Heat = {surface: (y) => 0.12 + 0.74 * soft(y, 47), depth: () => 0.5, base: 0.05};
/** Ön ısıtma suyu geçtikten sonra: iç yüzey baştan sona ılık-sıcak. */
const ONISITMA: Heat = {surface: (y) => 0.72 + 0.06 * soft(y, 40), depth: () => 4.2, base: 0.3};

/* ---------- akış ve kettle ---------- */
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

const Baslik: React.FC = () => <Statement top={290} lines={['Demleme suyunun', <><Em>ikinci</Em> işi</>]} />;

/* ---------- 1 · Açılış A: tek V60, dışarıdan; ağızdan bakınca iç yüzey hâlâ soğuk ---------- */
const AcilisA: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Stream x={540} y0={700} y1={1080} t={0.88} w={13} />
      <Spout x={540} y={700} from="right" />
      <ExteriorV60 k={6.2} ox={540} oy={1060} inner={0.04} liquid={12} t={0.84} />
    </svg>
    <Baslik />
  </AbsoluteFill>
);

/* ---------- 2 · Açılış B: dev kesit; sıcak su soğuk porselene ilk ısısını veriyor ---------- */
const AcilisB: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <SectionV60 id="ab" k={9.4} ox={W / 2} oy={760} left={DOKUS_1} right={DOKUS_1} brew={{liquid: 47, bed: 51, t: 0.7, stream: true, streamTop: 640}} handle={false} line={5} />
      <Spout x={W / 2} y={640} from="right" />
    </svg>
    <Baslik />
  </AbsoluteFill>
);

/* ---------- duvarın yakın kesiti ---------- */
type BrewS = {liquid: number; bed: number; t: number};
/** Sağ duvarın yakın kesiti: solda sıvı + yatak, ortada filtre/kaburga/porselen, sağda dış hava. */
const Panel: React.FC<{y0: number; h: number; heat: Heat; brew: BrewS; body?: typeof PLASTIK; id: string; centerY: number; k?: number}> = ({y0, h, heat, brew, body, id, centerY, k = 25}) => {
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

/* ---------- 4 · Parçacık ölçeği: çözünme hızı ve bileşen kinetiği ---------- */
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
      daha serin
    </Tag>
    <Tag x={margin} y={1042} align="left">
      daha sıcak
    </Tag>
  </AbsoluteFill>
);

/* ---------- 3 · Döküş döküş: aynı duvar, üç an ---------- */
const Dokusler: React.FC = () => {
  const rows: {h: Heat; brew: BrewS; tag: string}[] = [
    {h: DOKUS_1, brew: {liquid: 47, bed: 51, t: 0.64}, tag: '1. döküş'},
    {h: DOKUS_2, brew: {liquid: 30, bed: 50, t: 0.76}, tag: '2. döküş'},
    {h: DOKUS_3, brew: {liquid: 22, bed: 50, t: 0.82}, tag: '3. döküş'},
  ];
  const y0 = 250;
  const ph = 450;
  const gap = 12;
  return (
    <AbsoluteFill style={{background: color.paper}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {rows.map((r, i) => (
          <Panel key={i} y0={y0 + i * (ph + gap)} h={ph} heat={r.h} brew={r.brew} id={`d${i}`} centerY={40} k={15} />
        ))}
        {[1, 2].map((i) => (
          <line key={i} x1={0} x2={W} y1={y0 + i * (ph + gap) - gap / 2} y2={y0 + i * (ph + gap) - gap / 2} stroke={color.ink} strokeWidth={4} />
        ))}
      </svg>
      {rows.map((r, i) => (
        <Tag key={i} x={W - margin} y={y0 + i * (ph + gap) + ph - 72} align="left">
          <span style={{position: 'relative', left: -textW(r.tag)}}>{r.tag}</span>
        </Tag>
      ))}
    </AbsoluteFill>
  );
};

/* ---------- 5 · Fincan: aynı renk, farklı bileşen dengesi ---------- */
/** Fincandaki bileşen karışımı (nitel): serin demlemede iri ve yavaş aileler daha az. */
const MIX = {serin: {asit: 11, kafein: 5, iri: 2}, sicak: {asit: 12, kafein: 7, iri: 6}} as const;
const Fincan: React.FC<{cx: number; cy: number; mode: 'serin' | 'sicak'}> = ({cx, cy, mode}) => {
  const R = 240;
  const coffee = '#4A2C1B';
  const items: React.ReactNode[] = [];
  const pts = Array.from({length: 400}, (_, i) => {
    const a = rand(`fa${mode}${i}`) * Math.PI * 2;
    const d = Math.sqrt(rand(`fd${mode}${i}`)) * R * 0.84;
    return {x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, s: rand(`fs${mode}${i}`)};
  }).filter((p, i, all) => all.slice(0, i).every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 40));
  let j = 0;
  (['iri', 'kafein', 'asit'] as const).forEach((f) => {
    for (let i = 0; i < MIX[mode][f] && j < pts.length; i++, j++) {
      const p = pts[j];
      const key = `${mode}${f}${i}`;
      if (f === 'asit') items.push(<Aroma key={key} x={p.x} y={p.y} r={15} seed={key} />);
      else if (f === 'kafein') items.push(<Caffeine key={key} x={p.x} y={p.y} r={19} rot={p.s * 6} />);
      else items.push(<Iri key={key} x={p.x} y={p.y} seed={key} />);
    }
  });
  return (
    <g>
      <circle cx={cx + 9} cy={cy + 7} r={R + 46} fill={color.ink} opacity={0.16} />
      <circle cx={cx} cy={cy} r={R + 46} fill={color.ceramic} stroke={color.ink} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={R} fill={coffee} stroke={color.ink} strokeWidth={4} />
      {items}
    </g>
  );
};
const FincanDengesi: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Fincan cx={400} cy={720} mode="serin" />
      <Fincan cx={680} cy={1340} mode="sicak" />
    </svg>
    <Tag x={720} y={560} align="left">
      daha serin
    </Tag>
    <Tag x={margin} y={1610} align="left">
      daha sıcak
    </Tag>
  </AbsoluteFill>
);

/* ---------- 6 · Aynı kural, başka ekipmanlar ---------- */
const CAM: Body = {wall: 3.6, plate: {r: 46, top: 92, bottom: 97, neck: 13}, rib: 1.6};
const METAL: Body = {wall: 1.0, plate: {r: 44, top: 93, bottom: 95, neck: 11.5}, rib: 1.6};
const genel = (depth: number, c = 0.66): Heat => ({surface: (y) => 0.1 + (c - 0.1) * soft(y, 47), depth: () => depth, base: 0.05});

/** Basit duvar kesiti (silindir ya da sepet): dış duvar soğuk, iç kabuk ısınmış. */
const Kabuk: React.FC<{d: string; inner: string; fill: string; warm: string; line?: number}> = ({d, inner, fill, warm, line = 4}) => (
  <g>
    <path d={d} fill={color.ink} opacity={0.16} transform="translate(9 7)" />
    <path d={d} fill={fill} />
    <path d={inner} fill={warm} />
    <path d={d} fill="none" stroke={color.ink} strokeWidth={line} strokeLinejoin="round" />
  </g>
);
const FrenchPress: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => {
  const w = 45;
  const h = 120;
  const t = 2.6;
  const rect = (x0: number, y0: number, x1: number, y1: number) => `M ${x + x0 * k} ${y + y0 * k} L ${x + x1 * k} ${y + y0 * k} L ${x + x1 * k} ${y + y1 * k} L ${x + x0 * k} ${y + y1 * k} Z`;
  const wall = (s: number) => rect(s * w, 0, s * (w + t), h);
  const skin = (s: number) => rect(s * w, 40, s * (w + t * 0.55), h);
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
const Portafiltre: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => {
  const P = (a: number, b: number) => `${x + a * k} ${y + b * k}`;
  // kalın pirinç gövde (sepetin dışı) ve ince çelik sepet
  const body = `M ${P(-38, 0)} L ${P(38, 0)} L ${P(34, 26)} Q ${P(30, 34)} ${P(14, 34)} L ${P(-14, 34)} Q ${P(-30, 34)} ${P(-34, 26)} Z`;
  const cavity = `M ${P(-31, 0)} L ${P(31, 0)} L ${P(28, 22)} Q ${P(25, 27)} ${P(12, 27)} L ${P(-12, 27)} Q ${P(-25, 27)} ${P(-28, 22)} Z`;
  const skin = `M ${P(-31, 0)} L ${P(31, 0)} L ${P(29.5, 11)} L ${P(-29.5, 11)} Z`;
  return (
    <g>
      <path d={`M ${P(34, 14)} L ${P(110, 26)}`} stroke={color.ink} strokeWidth={13 * k * 0.9} strokeLinecap="round" />
      <path d={`M ${P(34, 14)} L ${P(110, 26)}`} stroke="#3B3532" strokeWidth={10 * k * 0.9} strokeLinecap="round" />
      <path d={body} fill={color.ink} opacity={0.16} transform="translate(9 7)" />
      <path d={body} fill={mix(heatColor(0.12), '#B9B6AE', 0.5)} />
      <path d={`M ${P(-38, 0)} L ${P(38, 0)} L ${P(36.8, 8)} L ${P(-36.8, 8)} Z`} fill={heatColor(0.42)} />
      <path d={body} fill="none" stroke={color.ink} strokeWidth={4} />
      <path d={cavity} fill="#3E2416" stroke={color.ink} strokeWidth={3} />
      <path d={skin} fill={heatColor(0.7)} opacity={0.0} />
      <path d={`M ${P(-6, 34)} L ${P(-8, 44)} M ${P(6, 34)} L ${P(8, 44)}`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};
const Ekipmanlar: React.FC = () => {
  const k = 3.15;
  const cells: {x: number; y: number; tag: string; el: React.ReactNode}[] = [
    {x: 285, y: 330, tag: 'porselen', el: <SectionV60 id="e1" k={k} ox={285} oy={330} b={PORSELEN} left={genel(1.6)} right={genel(1.6)} brew={{liquid: 47, bed: 51, t: 0.64}} handle={false} line={3.4} />},
    {x: 795, y: 330, tag: 'cam', el: <SectionV60 id="e2" k={k} ox={795} oy={330} b={CAM} left={genel(1.2)} right={genel(1.2)} brew={{liquid: 47, bed: 51, t: 0.68}} handle={false} line={3.4} />},
    {x: 285, y: 790, tag: 'metal', el: <SectionV60 id="e3" k={k} ox={285} oy={790} b={METAL} left={genel(2.5, 0.78)} right={genel(2.5, 0.78)} brew={{liquid: 47, bed: 51, t: 0.74}} handle={false} line={3.4} />},
    {x: 795, y: 790, tag: 'plastik', el: <SectionV60 id="e4" k={k} ox={795} oy={790} b={PLASTIK} left={PLASTIK_1} right={PLASTIK_1} brew={{liquid: 47, bed: 51, t: 0.76}} handle={false} line={3.4} />},
    {x: 285, y: 1300, tag: 'French press', el: <FrenchPress x={285} y={1290} k={2.3} />},
    {x: 795, y: 1300, tag: 'portafiltre', el: <Portafiltre x={740} y={1420} k={3.2} />},
  ];
  return (
    <AbsoluteFill style={{background: color.paper}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {cells.map((c, i) => (
          <g key={i}>{c.el}</g>
        ))}
      </svg>
      {cells.map((c, i) => (
        <Tag key={i} x={c.x} y={c.y + (i < 4 ? 330 : 300)}>
          {c.tag}
        </Tag>
      ))}
    </AbsoluteFill>
  );
};

/* ---------- 8 · Final: ön ısıtma suyu, ısınmış iç yüzey ---------- */
const Final: React.FC = () => (
  <AbsoluteFill style={{background: color.paper}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <SectionV60 id="fn" k={8.2} ox={W / 2} oy={820} left={ONISITMA} right={ONISITMA} brew={{liquid: 70, t: 0.86, stream: true, streamTop: 700}} handle={false} line={5} />
      <Spout x={W / 2} y={700} from="right" />
    </svg>
    <Statement top={290} lines={[<>Önce <Em>ısıtın</Em>.</>]} />
  </AbsoluteFill>
);

const FRAMES: React.FC[] = [
  AcilisA,
  AcilisB,
  Dokusler,
  Parcacik,
  FincanDengesi,
  Ekipmanlar,
  () => <Yakin centerY={46} a={PORSELEN_1} b={PLASTIK_1} bodyB={PLASTIK} brewA={{liquid: 47, bed: 51, t: 0.64}} brewB={{liquid: 47, bed: 51, t: 0.76}} tagA="porselen" tagB="plastik" />,
  Final,
];

export const STIL_KARE_SAYISI = FRAMES.length;

export const StilKareleri: React.FC = () => {
  const f = useCurrentFrame();
  const F = FRAMES[Math.min(FRAMES.length - 1, f)];
  return <F />;
};
