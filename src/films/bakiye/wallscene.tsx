/**
 * BAKİYE — duvar sahnesi (açılış → "Nasıl mı?" → canlı sistem → finansman → 222 milyon), tek kesintisiz kamera.
 *
 * Kamera koreografisi (film kareleri script.ts → B):
 *   1. Tek bardak yakından, kanca; "Starbucks" bardağa yazılır.
 *   2. 40× geri çekilme; sonunda hafif alttan bakış perspektifi: duvar izleyicinin üstüne eğilir, dipte insan.
 *   3. "Nasıl mı?": duvarın tepesine dalış (perspektif düzleşir); kartlar yağar.
 *   4. Kırbaç: dibe iniş, servis. 5. Geri çekilme: iki akış ve sabit kalan duvar birlikte.
 *   6. Alçak kadraj: duvarın altından hiç durmayan altın akış ("sürekli finansman").
 *   7. Kamera duvarı yukarı iter, zemin açılır: öngörülen bardaklar altına döner, ayrılır, yığınlar kurar.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {canvas, margin, misregister, type} from '../../system/tokens';
import {ease, lerp, lerpScale, mix, prog} from '../../system/motion';
import {rand} from '../../system/organic';
import {Fade, Line, Rich} from '../../system/type';
import {CUP_H, bodyPath, cardBandPath, cardPath, lidPath, sleevePath, strokeFor} from './cup';
import {CW, NC, NR, PX, PY, colX, kAt, baseY, settledCount, slotTop, toScreen, wallAt, type Cam, type GoldPick} from './wall';
import {GROUND, SKYLINE, STACK_RATIO, Skyline, stackHalfWidth} from './manhattan';
import {pal} from './palette';
import {B, copy} from './script';

const Wd = canvas.width;
const Hd = canvas.height;

/* ================= Kamera ================= */

const FOCAL = {col: 78, row: NR - 1};
const FX = colX(FOCAL.col);
const FY = slotTop(FOCAL.row) + (CUP_H * CW) / 2;
const TOP_Y = slotTop(NR - 1);

type Key = {at: number; dur: number; to: Partial<Cam>; e?: (t: number) => number};
const START: Cam = {s: 40, fx: FX, fy: FY, sx: 548, sy: 1250, p: 0, vx: 540};
const KEYS: Key[] = [
  // geri çekilme: son kadrajda duvar tabanı ~1600'de, perspektif açılır
  {at: B.zoom.at, dur: B.zoom.dur, to: {s: 2.2, sx: 600, sy: 1660 + FY * 2.2}, e: ease.zoom},
  // perspektif yalnızca duvar kadraja yerleşirken açılır (yakın planda taban çok uzaktadır)
  {at: B.zoom.at + B.zoom.dur - 26, dur: 30, to: {p: 0.72}, e: ease.move},
  // "Nasıl mı?": tepeye dalış
  {at: B.dive.at, dur: B.dive.dur, to: {s: 4.4, fx: colX(86) + PX / 2, fy: TOP_Y + 4 * PY, sx: 540, sy: 1020, p: 0}, e: ease.snap},
  {at: B.dive.at + B.dive.dur, dur: B.whip.at - B.dive.at - B.dive.dur, to: {s: 4.7}, e: ease.move},
  // kırbaç: dibe
  {at: B.whip.at, dur: B.whip.dur, to: {fy: -2 * PY, sy: 1240}, e: ease.snap},
  // geri çekilme: bütün sistem
  {at: B.pull.at, dur: B.pull.dur, to: {s: 1.22, fy: TOP_Y / 2, sy: 1080, p: 0.22}, e: ease.zoom},
  // alçak kadraj: taban 1020'de, altın akış görünür
  {at: B.fin.at, dur: B.fin.dur, to: {s: 2.1, fy: 0, sy: 1020, p: 0.32}, e: ease.move},
  // duvar yukarı itilir, zemin açılır
  {at: B.gold.tilt, dur: B.gold.tiltDur, to: {sy: 560}, e: ease.move},
  // duvar kadrajdan çıkar (Manhattan'a devir)
  {at: B.gold.exit, dur: B.gold.exitDur, to: {sy: -720}, e: ease.move},
];

export const camAt = (f: number): Cam => {
  let c = {...START};
  for (const k of KEYS) {
    const t = prog(f, k.at, k.dur, k.e ?? ease.move);
    if (t <= 0) continue;
    const n = {...c};
    for (const [key, v] of Object.entries(k.to) as [keyof Cam, number][]) n[key] = key === 's' ? lerpScale(c.s, v, t) : lerp(c[key], v, t);
    c = n;
  }
  return c;
};

/* ================= Altın bardaklar (222 milyon) ================= */

type Flight = GoldPick & {stack: number};
const GOLD: Flight[] = (() => {
  const g = B.gold;
  const cam = camAt(g.tilt + g.tiltDur + 2);
  const out: Flight[] = [];
  for (let i = FOCAL.col - 22; i <= FOCAL.col + 30; i++) {
    const n = settledCount(i);
    for (let k = 0; k < Math.min(n, 15); k++) {
      if (rand(`gold${i}:${k}`) > 0.085) continue;
      const [x, y] = toScreen(cam, colX(i), slotTop(k));
      if (x < 30 || x > Wd - 30 || y < 40) continue;
      // en yakın yığına gider
      let best = 0;
      SKYLINE.forEach((b, bi) => (Math.abs(b.x - x) < Math.abs(SKYLINE[best].x - x) ? (best = bi) : null));
      const turn = Math.round(lerp(g.turnFrom, g.turnTo, rand(`gt${i}:${k}`)));
      const leave = Math.round(Math.min(g.leaveTo, Math.max(turn + 16, lerp(g.leaveFrom, g.leaveTo, rand(`gl${i}:${k}`)))));
      out.push({col: i, k, turn, leave, stack: best});
    }
  }
  // her yığına en az üç bardak
  SKYLINE.forEach((_, bi) => {
    let have = out.filter((o) => o.stack === bi).length;
    for (let q = 0; have < 3 && q < out.length; q++) {
      const donor = out.find((o) => out.filter((z) => z.stack === o.stack).length > 4 && Math.abs(SKYLINE[o.stack].x - SKYLINE[bi].x) < 260);
      if (!donor) break;
      donor.stack = bi;
      have++;
    }
  });
  return out;
})();
// duvar modeli yerel kareyle çalışır (canlı sistemin başlangıcından)
const GOLD_MAP = new Map<string, GoldPick>(GOLD.map((g) => [`${g.col}:${g.k}`, {...g, turn: g.turn - B.liveStart, leave: g.leave - B.liveStart}]));
export const goldFlights = GOLD;

const landedShare = (f: number) => (bi: number) => {
  const mine = GOLD.filter((g) => g.stack === bi);
  if (!mine.length) return 0;
  const done = mine.reduce((a, g) => a + prog(f, g.leave + B.gold.flight - 4, 8, ease.set), 0);
  return done / mine.length;
};

/* ================= Duvar katmanı ================= */

const WallLayer: React.FC<{cam: Cam; f: number}> = ({cam, f}) => {
  const w = CW * cam.s;
  const local = f - B.liveStart;
  const kTop = kAt(cam, 0);
  const kk = Math.max(0.3, kTop);
  const c0 = Math.floor((cam.fx - cam.sx / cam.s / kk) / PX + (NC - 1) / 2) - 3;
  const c1 = Math.ceil((cam.fx + (Wd - cam.sx) / cam.s / kk) / PX + (NC - 1) / 2) + 3;
  const {cups, cards} = wallAt(local, c0, c1, GOLD_MAP);
  const {sw, dash} = strokeFor(w);
  let back = '';
  let body = '';
  let lid = '';
  let sleeve = '';
  const special: React.ReactNode[] = [];
  for (const c of cups) {
    const [x, top] = toScreen(cam, c.x, c.top);
    if (top > Hd + 50 || top < -Hd) continue;
    const k = cam.p ? kAt(cam, (c.top - cam.fy) * cam.s + cam.sy) : 1;
    const cw = w * k * c.sx;
    if (top + CUP_H * cw < -20) continue;
    if (c.state === 'hole') {
      const bw = PX * cam.s * k;
      back += `M${(x - bw / 2).toFixed(1)} ${(top - 1.8 * cam.s * k).toFixed(1)}h${bw.toFixed(1)}v${(PY * cam.s * k).toFixed(1)}h${(-bw).toFixed(1)}Z`;
      continue;
    }
    if (c.state !== 'empty') {
      const served = c.state === 'served';
      const fillC = served ? mix(pal.cup, pal.green, c.fill) : mix(pal.cup, pal.gold, c.fill);
      special.push(
        <g key={`sp${c.col}:${c.k}`}>
          {!served ? <path d={`M${(x - (PX / 2) * cam.s * k).toFixed(1)} ${(top - 1.8 * cam.s * k).toFixed(1)}h${(PX * cam.s * k).toFixed(1)}v${(PY * cam.s * k).toFixed(1)}h${(-PX * cam.s * k).toFixed(1)}Z`} fill={pal.forest} /> : null}
          <path d={bodyPath(x, top, cw)} fill={fillC} stroke={pal.ink} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={served ? undefined : dash} />
          <path d={lidPath(x, top, cw)} fill={served ? pal.cup : fillC} stroke={pal.ink} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={served ? undefined : dash} />
          <path d={sleevePath(x, top, cw)} fill={served ? mix(pal.cup, pal.forest, c.fill) : mix(pal.cream, pal.goldDeep, c.fill)} stroke={pal.ink} strokeWidth={sw * 0.8} />
        </g>,
      );
      continue;
    }
    if (c.sx === 1) {
      const bw = PX * cam.s * k;
      back += `M${(x - bw / 2).toFixed(1)} ${(top - 1.8 * cam.s * k).toFixed(1)}h${bw.toFixed(1)}v${(PY * cam.s * k).toFixed(1)}h${(-bw).toFixed(1)}Z`;
    }
    body += bodyPath(x, top, cw);
    lid += lidPath(x, top, cw);
    sleeve += sleevePath(x, top, cw);
  }
  let cardD = '';
  let bandD = '';
  for (const kd of cards) {
    const [x, y] = toScreen(cam, kd.x, kd.y);
    if (y < -200 || y > Hd + 200) continue;
    const cw = w * 1.05 * (cam.p ? kAt(cam, y) : 1);
    cardD += cardPath(x, y, cw * kd.sx, kd.rot);
    bandD += cardBandPath(x, y, cw * kd.sx, kd.rot);
  }
  const o = {x: misregister.x * Math.min(1, w / 60), y: misregister.y * Math.min(1, w / 60)};
  const b = baseY(cam);
  return (
    <g>
      {/* zemine düşen gölge: duvarın ağırlığı (perspektifle birlikte belirginleşir) */}
      <path d={`M0 ${b.toFixed(1)}H${Wd}V${(b + 30 * cam.s).toFixed(1)}H0Z`} fill={pal.forestDeep} opacity={0.12 + cam.p * 0.25} />
      <path d={back} fill={pal.forestDeep} transform={`translate(${o.x} ${o.y})`} />
      <path d={back} fill={pal.forest} />
      <path d={body} fill={pal.cup} />
      <path d={lid} fill={pal.cup} />
      <path d={sleeve} fill={pal.cream} />
      <path d={body} fill="none" stroke={pal.ink} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      <path d={lid} fill="none" stroke={pal.ink} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      <path d={sleeve} fill="none" stroke={pal.ink} strokeWidth={sw * 0.7} strokeDasharray={dash} />
      {special}
      <path d={cardD} fill={pal.gold} stroke={pal.ink} strokeWidth={Math.max(1, sw)} strokeLinejoin="round" />
      <path d={bandD} fill={pal.green} />
    </g>
  );
};

/** Düşen kartların ve servis edilen bardakların arkasındaki kısa mürekkep izleri (yalnızca yakın planda). */
const SpeedLines: React.FC<{cam: Cam; f: number}> = ({cam, f}) => {
  const w = CW * cam.s;
  if (w < 22) return null;
  const local = f - B.liveStart;
  const {cards, cups} = wallAt(local, 50, 125);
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
  return <path d={d} stroke={pal.ink} strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />;
};

/* ================= İnsan (ölçek) ================= */

/**
 * Duvarın dibinde duran, başını kaldırıp duvara bakan kişi; elinde (dolu) bir bardak. (x, y) = ayak ucu, h = boy.
 * Okunaklı siluet: baş ve boyun yukarı eğik, omuzlar, dirsekten bükülmüş kol, iki bacak arasında boşluk.
 */
const Person: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => {
  if (h < 4) return null;
  const u = h / 100;
  const P = (dx: number, dy: number) => `${(x + dx * u).toFixed(1)} ${(y - dy * u).toFixed(1)}`;
  const body =
    `M${P(-11, 80)}Q${P(0, 85)} ${P(11, 80)}L${P(13, 46)}L${P(9, 45)}L${P(8, 0)}L${P(2, 0)}L${P(0, 40)}L${P(-2, 0)}L${P(-8, 0)}L${P(-9, 45)}L${P(-13, 46)}Z`;
  const neck = `M${P(-3, 80)}L${P(0, 88)}L${P(5, 87)}L${P(4, 80)}Z`;
  const arm = `M${P(10, 78)}Q${P(15, 64)} ${P(13, 56)}L${P(4, 60)}L${P(5, 64)}L${P(11, 62)}Q${P(12, 70)} ${P(8, 76)}Z`;
  const cupW = 7 * u;
  return (
    <g>
      <ellipse cx={x + 2 * u} cy={y + 1.5 * u} rx={24 * u} ry={3.2 * u} fill={pal.forestDeep} opacity={0.3} />
      <path d={neck} fill={pal.ink} />
      <circle cx={x + 4 * u} cy={y - 95 * u} r={8.6 * u} fill={pal.ink} />
      <path d={body} fill={pal.ink} />
      <path d={arm} fill={pal.ink} />
      <path d={bodyPath(x + 3 * u, y - 67 * u, cupW)} fill={pal.green} />
      <path d={lidPath(x + 3 * u, y - 67 * u, cupW)} fill={pal.cup} />
    </g>
  );
};

/* ================= Altın akış ("sürekli finansman") ================= */

const Stream: React.FC<{cam: Cam; f: number}> = ({cam, f}) => {
  const grow = prog(f, B.fin.stream, 30, ease.draw);
  const leave = prog(f, B.fin.streamOut, 26, ease.exit);
  if (grow <= 0 || leave >= 1) return null;
  const [, y0] = toScreen(cam, 0, 8);
  const [, y1] = toScreen(cam, 0, 30);
  const x0 = leave * Wd;
  const x1 = grow * Wd + 40;
  const h = y1 - y0;
  const off = -(f - B.fin.stream) * 9; // akış hiç durmaz: sağa doğru
  return (
    <g>
      <path d={`M${x0} ${y0 + 4}H${x1}V${y1 + 4}H${x0}Z`} fill={pal.goldDeep} />
      <path d={`M${x0} ${y0}H${x1}V${y1}H${x0}Z`} fill={pal.gold} stroke={pal.ink} strokeWidth={2.4} />
      <path d={`M${x0} ${(y0 + y1) / 2}H${x1}`} stroke={pal.goldPale} strokeWidth={h * 0.32} strokeDasharray={`${h * 1.2} ${h * 0.8}`} strokeDashoffset={off} />
    </g>
  );
};

/* ================= Sahne ================= */

export const SceneWall: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  // odak bardağına yazılan isim
  const [lx, ltop] = toScreen(cam, FX, slotTop(FOCAL.row));
  const lw = CW * cam.s * (cam.p ? kAt(cam, ltop) : 1);
  const write = prog(f, B.label.in, B.label.landed - B.label.in, ease.draw);
  const [px, py] = toScreen(cam, -120, 0);
  const g = B.gold;
  const flights = GOLD.filter((q) => f >= q.leave && f < q.leave + g.flight);
  const grow = landedShare(f);
  const showStacks = f >= g.leaveFrom;
  return (
    <AbsoluteFill style={{background: pal.paper}}>
      <svg width={Wd} height={Hd} style={{position: 'absolute', inset: 0}}>
        {showStacks ? <Skyline morph={() => 0} grow={grow} water={0} /> : null}
        <SpeedLines cam={cam} f={f} />
        <WallLayer cam={cam} f={f} />
        <Stream cam={cam} f={f} />
        <Person x={px} y={py} h={75 * cam.s} />
        {write > 0 && lw > 30 ? (
          <g transform={`rotate(-7 ${lx} ${ltop + 0.6 * lw})`}>
            <clipPath id="yaz">
              <rect x={lx - 0.42 * lw} y={ltop} width={0.84 * lw * write} height={lw} />
            </clipPath>
            <text x={lx} y={ltop + 0.52 * lw} textAnchor="middle" clipPath="url(#yaz)"
              style={{fontFamily: type.statement.fontFamily, fontStyle: 'italic', fontWeight: 520, fontSize: 0.19 * lw, fill: pal.green, fontVariationSettings: '"opsz" 144, "SOFT" 100, "WONK" 1'}}>
              {copy.label}
            </text>
          </g>
        ) : null}
        {flights.map((q) => {
          const t = prog(f, q.leave, g.flight, ease.build);
          const [x0, y0] = toScreen(camAt(q.leave), colX(q.col), slotTop(q.k));
          const b = SKYLINE[q.stack];
          const sh = b.height * STACK_RATIO * grow(q.stack);
          const tw = stackHalfWidth(b) * 2;
          const w0 = CW * camAt(q.leave).s;
          const x = lerp(x0, b.x, t);
          const top = lerp(y0, GROUND - sh - tw * 0.3, t) - Math.sin(t * Math.PI) * 60;
          const w = lerpScale(w0, tw, t);
          return (
            <g key={`${q.col}:${q.k}`}>
              <path d={bodyPath(x, top, w)} fill={pal.gold} stroke={pal.ink} strokeWidth={Math.max(1.2, w * 0.03)} strokeLinejoin="round" />
              <path d={lidPath(x, top, w)} fill={pal.goldPale} stroke={pal.ink} strokeWidth={Math.max(1.2, w * 0.03)} strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: margin, top: 300}}>
        <Line in={B.hook.in} out={B.hook.out} role="statement">
          <Rich text={copy.hook} />
        </Line>
      </div>
      <div style={{position: 'absolute', left: margin - 10, top: 250}}>
        <Line in={B.debt.in} out={B.debt.out} role="figure">
          {copy.debt.figure}
        </Line>
        <Fade in={B.debt.in + 8} out={B.debt.out} style={{...type.word, fontSize: 104, color: pal.ink, marginTop: -6, marginLeft: 12}}>
          {copy.debt.word}
        </Fade>
        <Fade in={B.debt.in + 16} out={B.debt.out} style={{...type.unit, color: pal.green, marginTop: 22, marginLeft: 16}}>
          {copy.debt.unit}
        </Fade>
      </div>
      <div style={{position: 'absolute', left: margin, top: 1150}}>
        <Line in={B.fin.text.in} out={B.fin.text.out} role="statement">
          <Rich text={copy.finance} />
        </Line>
      </div>
      <div style={{position: 'absolute', left: margin - 10, top: 640}}>
        <Line in={B.breakage.in} out={B.breakage.out} role="figure">
          {copy.breakage.figure}
        </Line>
        <Fade in={B.breakage.in + 8} out={B.breakage.out} style={{...type.word, fontSize: 104, color: pal.ink, marginTop: -6, marginLeft: 12}}>
          {copy.breakage.word}
        </Fade>
        <Fade in={B.breakage.in + 16} out={B.breakage.out} style={{...type.unit, color: pal.green, marginTop: 22, marginLeft: 16}}>
          {copy.breakage.unit}
        </Fade>
      </div>
    </AbsoluteFill>
  );
};
