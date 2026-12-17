/**
 * V60 02 — kesit ve dış görünüş (filme özgü illüstrasyon)
 *
 * Geometri milimetre cinsinden, Hario VDC-02 ölçülerinden: üst iç çap ~116 mm, 60° koni, toplam yükseklik ~100 mm.
 * Koordinat: (r, y) — r eksenden yatay uzaklık, y ağız kenarından aşağı. Çizim `k` px/mm ölçeğiyle yerleşir.
 *
 * Isı dili: sıcaklık = renk (düz, kademeli bantlar; gradyan ve ölçek yok). Porselendeki ısı, iç yüzeyden
 * duvarın içine doğru eş-sıcaklık bantlarıyla ilerler; bant derinliği yüzeydeki temasa göre yer yer değişir
 * (homojen olmayan ısınma). Değerler ölçüm değildir: yalnızca nitel bir anlatım içindir.
 */
import React from 'react';
import {color, misregister} from '../../../system/tokens';
import {mix} from '../../../system/motion';
import {rand, smoothClosed, type P} from '../../../system/organic';

/** Sıcaklık bantları: 0 = oda sıcaklığı (buz mavisi) → 5 = demleme suyu (kiremit). */
export const heat = ['#CFDFE7', '#E2E5DE', '#ECD8BA', '#E4B48C', '#D68B60', '#C46941'] as const;
/** Sürekli değer (0–1) → düz renk (sıvılar için: her bölge tek düz renk). */
export const heatColor = (t: number) => {
  const x = Math.min(0.9999, Math.max(0, t)) * (heat.length - 1);
  const i = Math.floor(x);
  return mix(heat[i], heat[i + 1], x - i);
};

const TAN = Math.tan(Math.PI / 6);
const COS = Math.cos(Math.PI / 6);
const SIN = Math.sin(Math.PI / 6);
export const CONE_H = 83; // iç koninin alt ucu (delik başlangıcı)
export const rIn = (y: number) => 58 - y * TAN;

export type Body = {
  /** Yatay duvar kalınlığı (mm). Porselen ~6, plastik ~2. */
  wall: number;
  /** Taban: boyun ve plaka. */
  plate: {r: number; top: number; bottom: number; neck: number};
  /** Kaburga yüksekliği (mm); filtre bunların tepesine yaslanır. */
  rib: number;
};
export const PORSELEN: Body = {wall: 6, plate: {r: 50, top: 92, bottom: 99, neck: 14.5}, rib: 1.6};
export const PLASTIK: Body = {wall: 2.2, plate: {r: 48, top: 93, bottom: 96, neck: 12.5}, rib: 1.6};

/** Bir yan duvarın (sgn: −1 sol, +1 sağ) kesit poligonu, mm. */
const wallPoly = (b: Body, sgn: number): P[] => {
  const pts: P[] = [];
  const yEnd = (58 + b.wall - b.plate.neck) / TAN; // dış yüzeyin boyuna ulaştığı derinlik
  pts.push([58, 0]);
  for (let y = 0; y <= CONE_H; y += 4) pts.push([rIn(y), y]);
  pts.push([rIn(CONE_H), CONE_H]);
  pts.push([rIn(CONE_H), b.plate.bottom]);
  pts.push([b.plate.r - 2, b.plate.bottom]);
  pts.push([b.plate.r, b.plate.bottom - 2]);
  pts.push([b.plate.r, b.plate.top + 1.5]);
  pts.push([b.plate.r - 2, b.plate.top]);
  pts.push([b.plate.neck, b.plate.top]);
  pts.push([b.plate.neck, Math.min(yEnd, b.plate.top - 1)]);
  for (let y = Math.floor(yEnd / 4) * 4; y > 0; y -= 4) pts.push([rIn(y) + b.wall, y]);
  pts.push([58 + b.wall, 0]);
  pts.push([58 + b.wall + 2.5, -2.2]);
  pts.push([58 + 0.5, -2.2]);
  return pts.map(([r, y]) => [r * sgn, y] as P);
};

export type Heat = {
  /** İç yüzeyin ısınma düzeyi (0–1), derinliğe (y, mm) göre. */
  surface: (y: number) => number;
  /** Isının duvara işleme derinliği ölçeği (mm). */
  depth: (y: number) => number;
  /** Boyun ve plakanın düzeyi (0–1). */
  base: number;
};
export const COLD: Heat = {surface: () => 0, depth: () => 0, base: 0};

/** Düzey L bandının kalınlığı (mm): yüzeyde `c`, derinlikle e^(−d/δ) azalır; c·e^(−d/δ) = L/5 eşiği. */
const bandDepth = (c: number, delta: number, L: number) => {
  const th = L / heat.length;
  if (c <= th || delta <= 0) return 0;
  return delta * Math.log(c / th);
};

/** Kaburgaların derinlikleri (sarmal olduğundan iki yanda faz farklı). */
export const ribsAt = (sgn: number) => Array.from({length: 9}, (_, i) => 7 + i * 9.2 + (sgn < 0 ? 4.6 : 0)).filter((y) => y < CONE_H - 4);
/** Kaburgaya değen noktalarda ısı biraz daha iyi geçer; aralardaki hava boşlukları yavaşlatır. */
export const ribFactor = (y: number, sgn: number) => {
  const d = Math.min(...ribsAt(sgn).map((r) => Math.abs(r - y)));
  return 0.9 + 0.16 * Math.exp(-(d * d) / 6);
};

type Map = (r: number, y: number) => P;

const Side: React.FC<{b: Body; sgn: number; h: Heat; m: Map; id: string; line: number; dashed?: boolean; plain?: string}> = ({b, sgn, h, m, id, line, dashed, plain}) => {
  const poly = wallPoly(b, sgn).map(([r, y]) => m(r, y));
  const d = smoothClosed(poly, 0.15);
  const maxD = b.wall * COS;
  // her düzey için bant: iç yüzey ile eş-sıcaklık eğrisi arası
  const bands = plain
    ? []
    : heat.slice(1).map((_, i) => {
        const L = i + 1;
        const ys = Array.from({length: 84}, (_, k) => (k / 83) * CONE_H);
        const inner = ys.map((y) => [rIn(y), y] as P);
        const outer = ys.map((y) => {
          const c = Math.min(1, h.surface(y) * ribFactor(y, sgn));
          const dd = Math.min(maxD * 1.05, bandDepth(c, h.depth(y), L));
          return [rIn(y) + dd * COS, y + dd * SIN] as P;
        });
        const pts = [...inner, ...outer.reverse()].map(([r, y]) => m(r * sgn, y));
        return {L, d: 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z'};
      });
  const baseFill = plain ?? heatColor(h.base * 0.999);
  return (
    <g>
      <defs>
        <clipPath id={`w${id}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={color.ink} opacity={0.16} transform={`translate(${misregister.x} ${misregister.y})`} />
      <path d={d} fill={plain ?? heat[0]} />
      <g clipPath={`url(#w${id})`}>
        {plain ? null : (
          <rect
            x={Math.min(m(sgn * 0, b.plate.top - 9)[0], m(sgn * b.plate.r, 0)[0]) - 5}
            y={m(0, CONE_H + 2)[1]}
            width={Math.abs(m(b.plate.r, 0)[0] - m(0, 0)[0]) + 10}
            height={Math.abs(m(0, b.plate.bottom + 2)[1] - m(0, CONE_H + 2)[1])}
            fill={baseFill}
          />
        )}
        {bands.map((bd) => (
          <path key={bd.L} d={bd.d} fill={heat[bd.L]} stroke={heat[bd.L]} strokeWidth={0.8} />
        ))}
      </g>
      <path d={d} fill="none" stroke={color.ink} strokeWidth={line} strokeLinejoin="round" strokeDasharray={dashed ? `${line * 5} ${line * 3.4}` : undefined} />
    </g>
  );
};

/** Kesit içindeki sıvı ve kahve yatağı. */
export type Brew = {
  /** Sıvı yüzeyi (mm, ağızdan aşağı). */
  liquid: number;
  /** Sıvının ısısı (0–1). */
  t: number;
  /** Kahve yatağının yüzeyi (mm); yoksa yatak çizilmez. */
  bed?: number;
  /** Su akışı (kettle'dan) — üstten sıvıya. */
  stream?: boolean;
  /** Sıvı rengi ısı yerine sabit olsun (ör. kapasite karşılaştırması). */
  plainFill?: string;
  /** Akışın başladığı ekran yüksekliği (px). */
  streamTop?: number;
};

const paperR = (b: Body, y: number) => rIn(y) - b.rib / COS;
const TIP = (58 - 1.6 / COS - 3) / TAN; // filtre ucunun derinliği

const BrewLayer: React.FC<{b: Body; brew: Brew; m: Map; k: number; seed: string; line: number}> = ({b, brew, m, k, seed, line}) => {
  const ys = (from: number) => Array.from({length: 30}, (_, i) => from + ((TIP - from) * i) / 29);
  const region = (from: number) => {
    const L = ys(from).map((y) => m(-Math.max(0.5, paperR(b, y)), y));
    const R = ys(from).map((y) => m(Math.max(0.5, paperR(b, y)), y)).reverse();
    return 'M ' + [...L, ...R].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z';
  };
  const fill = brew.plainFill ?? heatColor(brew.t);
  // yatak: kahve parçacıkları (düzensiz küçük taneler)
  const grains: {x: number; y: number; r: number; c: string}[] = [];
  if (brew.bed !== undefined) {
    const n = 260;
    for (let i = 0; i < n; i++) {
      const y = brew.bed + Math.sqrt(rand(`${seed}gy${i}`)) * (TIP - 2 - brew.bed);
      const w = paperR(b, y) - 1.2;
      if (w <= 0.6) continue;
      const r = (rand(`${seed}gx${i}`) * 2 - 1) * w;
      grains.push({x: r, y, r: 0.55 + rand(`${seed}gr${i}`) * 0.75, c: ['#5F3C25', '#7A4E2E', '#4B2E1C'][Math.floor(rand(`${seed}gc${i}`) * 3)]});
    }
  }
  const paper = (sgn: number) => {
    const pts = Array.from({length: 40}, (_, i) => (i / 39) * TIP).map((y) => m(sgn * Math.max(0.3, paperR(b, y)), y));
    return 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  };
  const top: P = [m(0, 0)[0], brew.streamTop ?? m(0, -60)[1]];
  const surf = m(0, brew.liquid);
  return (
    <g>
      {brew.stream ? (
        <path
          d={`M ${top[0] - 1.6 * k} ${top[1]} Q ${top[0] - 1.4 * k} ${(top[1] + surf[1]) / 2} ${surf[0] - 1.1 * k} ${surf[1]} L ${surf[0] + 1.1 * k} ${surf[1]} Q ${top[0] + 1.4 * k} ${(top[1] + surf[1]) / 2} ${top[0] + 1.6 * k} ${top[1]} Z`}
          fill={fill}
          stroke={color.ink}
          strokeWidth={line * 0.7}
        />
      ) : null}
      <path d={region(brew.liquid)} fill={fill} />
      {grains.map((g, i) => {
        const p = m(g.x, g.y);
        return <circle key={i} cx={p[0]} cy={p[1]} r={g.r * k} fill={g.c} />;
      })}
      <path d={paper(-1)} fill="none" stroke={color.ink} strokeWidth={line * 0.6} />
      <path d={paper(1)} fill="none" stroke={color.ink} strokeWidth={line * 0.6} />
    </g>
  );
};

/** Kaburgalar: iç yüzeyden filtreye uzanan küçük çıkıntılar; rengi bulundukları yüzeyin ısısı. */
const Ribs: React.FC<{b: Body; sgn: number; h: Heat; m: Map; k: number; line: number; plain?: string}> = ({b, sgn, h, m, k, line, plain}) => (
  <g>
    {ribsAt(sgn).map((y) => {
      const c = Math.min(1, h.surface(y) * ribFactor(y, sgn));
      const lvl = Math.floor(c * heat.length * 0.999);
      const base = m(sgn * rIn(y), y);
      const tip = m(sgn * (rIn(y) - b.rib / COS), y);
      const cx = (base[0] + tip[0]) / 2;
      const rx = Math.abs(base[0] - tip[0]) / 2 + 0.6 * k;
      return <ellipse key={y} cx={cx} cy={base[1]} rx={rx} ry={1.3 * k} fill={plain ?? heat[Math.max(0, lvl)]} stroke={color.ink} strokeWidth={line * 0.5} />;
    })}
  </g>
);

/** Tam kesit: iki yan duvar, kaburgalar, filtre, sıvı ve yatak. */
export const SectionV60: React.FC<{
  k: number;
  ox: number;
  oy: number;
  b?: Body;
  left?: Heat;
  right?: Heat;
  brew?: Brew;
  id: string;
  dashed?: boolean;
  /** Isıyı göstermeden düz seramik dolgu (kapasite karşılaştırması). */
  plain?: string;
  line?: number;
  handle?: boolean;
}> = ({k, ox, oy, b = PORSELEN, left = COLD, right = COLD, brew, id, dashed, plain, line = 4, handle = true}) => {
  const m: Map = (r, y) => [ox + r * k, oy + y * k];
  const hp = [
    [rIn(18) + b.wall, 18],
    [rIn(16) + b.wall + 14, 21],
    [rIn(16) + b.wall + 18, 36],
    [rIn(40) + b.wall + 12, 52],
    [rIn(52) + b.wall, 52],
  ].map(([r, y]) => m(r, y));
  return (
    <g>
      {handle ? (
        <path
          d={`M ${hp[0][0]} ${hp[0][1]} C ${hp[1][0]} ${hp[1][1]}, ${hp[2][0]} ${hp[2][1]}, ${hp[3][0]} ${hp[3][1]} L ${hp[4][0]} ${hp[4][1]}`}
          fill="none"
          stroke={color.ink}
          strokeWidth={line * 1.4}
          strokeLinecap="round"
          strokeDasharray={dashed ? `${line * 5} ${line * 3.4}` : undefined}
        />
      ) : null}
      {brew ? <BrewLayer b={b} brew={brew} m={m} k={k} seed={id} line={line} /> : null}
      <Ribs b={b} sgn={-1} h={left} m={m} k={k} line={line} plain={plain} />
      <Ribs b={b} sgn={1} h={right} m={m} k={k} line={line} plain={plain} />
      <Side b={b} sgn={-1} h={left} m={m} id={`${id}L`} line={line} dashed={dashed} plain={plain} />
      <Side b={b} sgn={1} h={right} m={m} id={`${id}R`} line={line} dashed={dashed} plain={plain} />
    </g>
  );
};

/** Dış görünüş, hafif yukarıdan (≈35°): ağızdan iç yüzey ve sıvı görünür. */
export const ExteriorV60: React.FC<{k: number; ox: number; oy: number; inner: number; liquid: number; t: number; flip?: boolean; line?: number}> = ({
  k,
  ox,
  oy,
  inner,
  liquid,
  t,
  flip,
  line = 4.5,
}) => {
  const E = 0.3; // elips basıklığı (≈17° yukarıdan)
  const C = 0.95; // derinlik kısalması
  const s = flip ? -1 : 1;
  const X = (r: number) => ox + r * k * s;
  const Y = (y: number) => oy + y * k * C;
  const rim = {rx: 66 * k, ry: 66 * k * E};
  const rimIn = {rx: 58 * k, ry: 58 * k * E};
  const neckY = 86;
  const body = `M ${X(-66)} ${Y(0)} L ${X(-14.5)} ${Y(neckY)} L ${X(-14.5)} ${Y(92)} L ${X(14.5)} ${Y(92)} L ${X(14.5)} ${Y(neckY)} L ${X(66)} ${Y(0)} A ${rim.rx} ${rim.ry} 0 0 ${flip ? 0 : 1} ${X(-66)} ${Y(0)} Z`;
  const plate = {cy: Y(95.5), rx: 50 * k, ry: 50 * k * E};
  const lr = rIn(liquid) * k;
  const hx = (y: number) => X(rIn(y) + 6);
  return (
    <g>
      <defs>
        <clipPath id={`rim${ox}`}>
          <ellipse cx={ox} cy={Y(0)} rx={rimIn.rx} ry={rimIn.ry} />
        </clipPath>
      </defs>
      {/* kulp */}
      <path
        d={`M ${hx(14)} ${Y(14)} C ${X(rIn(12) + 28)} ${Y(16)}, ${X(rIn(30) + 30)} ${Y(40)}, ${X(rIn(48) + 16)} ${Y(56)} L ${hx(54)} ${Y(56)}`}
        fill="none"
        stroke={color.ink}
        strokeWidth={line * 3.2}
        strokeLinecap="round"
      />
      <path
        d={`M ${hx(14)} ${Y(14)} C ${X(rIn(12) + 28)} ${Y(16)}, ${X(rIn(30) + 30)} ${Y(40)}, ${X(rIn(48) + 16)} ${Y(56)} L ${hx(54)} ${Y(56)}`}
        fill="none"
        stroke={color.ceramic}
        strokeWidth={line * 1.6}
        strokeLinecap="round"
      />
      <ellipse cx={ox + misregister.x} cy={plate.cy + misregister.y} rx={plate.rx} ry={plate.ry} fill={color.ink} opacity={0.16} />
      <ellipse cx={ox} cy={plate.cy} rx={plate.rx} ry={plate.ry} fill={color.ceramic} stroke={color.ink} strokeWidth={line} />
      <path d={body} fill={color.ink} opacity={0.16} transform={`translate(${misregister.x} ${misregister.y})`} />
      <path d={body} fill={color.ceramic} stroke={color.ink} strokeWidth={line} strokeLinejoin="round" />
      <ellipse cx={ox} cy={Y(0)} rx={rim.rx} ry={rim.ry} fill={color.ceramic} stroke={color.ink} strokeWidth={line} />
      <ellipse cx={ox} cy={Y(0)} rx={rimIn.rx} ry={rimIn.ry} fill={heatColor(inner)} stroke={color.ink} strokeWidth={line * 0.8} />
      <g clipPath={`url(#rim${ox})`}>
        <ellipse cx={ox} cy={Y(liquid)} rx={lr} ry={lr * E} fill={heatColor(t)} stroke={color.ink} strokeWidth={line * 0.7} />
      </g>
    </g>
  );
};
