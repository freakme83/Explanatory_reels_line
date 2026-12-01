/**
 * BAKİYE — final: Manhattan'dan ön ödeme ekonomisine
 *
 * Kamera geri çekilir: Manhattan kadrajı, büyük bir ızgaranın tek karosu olur. Diğer karolar başka ön ödemeler:
 * bardak duvarları, hediye kartları, biletler, abonelik takvimleri, telefon kontörleri, hediye kutuları.
 * "Tüketimimizden" ile hepsi dolu ve yeşildir (tüketilen); "değil, tüketme" ile merkezden dışa bir dalga hepsini
 * kesik çizgili boş biçime çevirir (tüketme ihtimali); bir kısmı altına döner (hiç kullanılmayan, gelire dönen).
 * Bu, son cümlenin görsel sonucudur: duvar artık tek bir şirketin değil, ekonominin dokusudur.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {canvas, margin} from '../../system/tokens';
import {ease, lerp, lerpScale, mix, prog} from '../../system/motion';
import {rand} from '../../system/organic';
import {Lines} from '../../system/type';
import {bodyPath, cardBandPath, cardPath, lidPath, sleevePath} from './cup';
import {Skyline} from './manhattan';
import {pal} from './palette';
import {B, copy} from './script';

const Wd = canvas.width;
const Hd = canvas.height;
const TW = 1080;
const TH = 1920;
const G = 90;
const S_END = 0.15;
const COLS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const ROWS = [-6, -5, -4, -3, -2, -1, 0, 1];
const BLOCK_BOTTOM = 1120;
/** Baskı kayması (karo gölgesi), karo birimiyle. */
const misX = 40;
const misY = 30;

type Kind = 'cups' | 'card' | 'ticket' | 'calendar' | 'phone' | 'gift';
const KINDS: Kind[] = ['cups', 'card', 'ticket', 'calendar', 'phone', 'gift'];
const kindOf = (i: number, j: number): Kind => KINDS[Math.floor(rand(`k${i},${j}`) * KINDS.length)];

/** Karo içi simge yolları (karo koordinatları 1080 × 1920, merkez 540, 960). */
const iconPaths = (kind: Kind): {main: string; detail: string} => {
  const cx = 540;
  const cy = 960;
  switch (kind) {
    case 'card':
      return {main: cardPath(cx, cy, 760, -0.08), detail: cardBandPath(cx, cy, 760, -0.08)};
    case 'ticket': {
      const w = 780, h = 400, r = 60;
      const x0 = cx - w / 2, y0 = cy - h / 2;
      const main = `M${x0} ${y0}H${x0 + w}V${cy - r}A${r} ${r} 0 0 0 ${x0 + w} ${cy + r}V${y0 + h}H${x0}V${cy + r}A${r} ${r} 0 0 0 ${x0} ${cy - r}Z`;
      return {main, detail: `M${cx + 190} ${y0 + 30}V${y0 + h - 30}M${x0 + 90} ${cy - 60}H${cx + 110}M${x0 + 90} ${cy + 40}H${cx + 40}`};
    }
    case 'calendar': {
      const w = 620, h = 600, x0 = cx - w / 2, y0 = cy - h / 2 + 30;
      let grid = `M${x0} ${y0 + 140}H${x0 + w}`;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) grid += `M${x0 + 60 + c * 135} ${y0 + 200 + r * 120}h70v60h-70Z`;
      return {main: `M${x0} ${y0}H${x0 + w}V${y0 + h}H${x0}Z`, detail: `${grid}M${x0 + 150} ${y0 - 60}V${y0 + 50}M${x0 + w - 150} ${y0 - 60}V${y0 + 50}`};
    }
    case 'phone': {
      const w = 380, h = 720, x0 = cx - w / 2, y0 = cy - h / 2, r = 50;
      const main = `M${x0 + r} ${y0}H${x0 + w - r}Q${x0 + w} ${y0} ${x0 + w} ${y0 + r}V${y0 + h - r}Q${x0 + w} ${y0 + h} ${x0 + w - r} ${y0 + h}H${x0 + r}Q${x0} ${y0 + h} ${x0} ${y0 + h - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}Z`;
      return {main, detail: `M${x0 + 40} ${y0 + 90}H${x0 + w - 40}V${y0 + h - 120}H${x0 + 40}Z M${cx - 30} ${y0 + h - 60}H${cx + 30}`};
    }
    case 'gift': {
      const w = 560, x0 = cx - w / 2, y0 = cy - 180;
      const main = `M${x0} ${y0}H${x0 + w}V${y0 + 120}H${x0}Z M${x0 + 30} ${y0 + 120}H${x0 + w - 30}V${y0 + 500}H${x0 + 30}Z`;
      const bow = `M${cx} ${y0}C${cx - 160} ${y0 - 170} ${cx - 220} ${y0 - 20} ${cx} ${y0}C${cx + 220} ${y0 - 20} ${cx + 160} ${y0 - 170} ${cx} ${y0}`;
      return {main, detail: `M${cx} ${y0}V${y0 + 500}${bow}`};
    }
    case 'cups': {
      // küçük bir bardak duvarı: Starbucks'ın duvarı bu ekonominin karolarından biridir
      let main = '';
      let detail = '';
      for (let r = 0; r < 6; r++)
        for (let c = 0; c < 5; c++) {
          const x = 180 + c * 180;
          const top = 470 + r * 200;
          main += bodyPath(x, top, 130) + lidPath(x, top, 130);
          detail += sleevePath(x, top, 130);
        }
      return {main, detail};
    }
  }
};

const ICONS = new Map<Kind, {main: string; detail: string}>(KINDS.map((k) => [k, iconPaths(k)]));

export const finaleCam = (f: number) => {
  const t = prog(f, B.final.start, B.final.pullDur, ease.zoom);
  const S = lerpScale(1, S_END, t);
  const syEnd = BLOCK_BOTTOM - (ROWS[ROWS.length - 1] * (TH + G) + TH - TH / 2) * S_END;
  return {S, sx: Wd / 2, sy: lerp(Hd / 2, syEnd, t), rot: lerp(0, -4, t)};
};

export const SceneFinale: React.FC = () => {
  const f = useCurrentFrame();
  const {S, sx, sy, rot} = finaleCam(f);
  const sw = Math.max(3, 2.4 / S);
  const tiles: React.ReactNode[] = [];
  for (const j of ROWS)
    for (const i of COLS) {
      if (i === 0 && j === 0) continue;
      const kind = kindOf(i, j);
      const {main, detail} = ICONS.get(kind)!;
      const d = Math.hypot(i, j * 1.4);
      const q = prog(f, B.final.wave + d * 3, 12, ease.set);
      const golden = rand(`g${i},${j}`) < 0.22;
      const fillC = mix(pal.green, golden ? pal.gold : pal.cup, q);
      const dash = q > 0.5 ? `${sw * 4} ${sw * 3}` : undefined;
      tiles.push(
        <g key={`${i},${j}`} transform={`translate(${i * (TW + G)} ${j * (TH + G)})`}>
          <rect x={misX} y={misY} width={TW} height={TH} fill={pal.forestDeep} />
          <rect width={TW} height={TH} fill={pal.forest} />
          <path d={main} fill={fillC} stroke={pal.ink} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" fillRule="evenodd" />
          <path d={detail} fill="none" stroke={mix(pal.cup, pal.ink, q)} strokeWidth={sw * 0.8} strokeDasharray={dash} strokeLinecap="round" />
        </g>,
      );
    }
  return (
    <AbsoluteFill style={{background: pal.paper}}>
      <svg width={Wd} height={Hd} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${sx} ${sy}) rotate(${rot}) scale(${S}) translate(${-TW / 2} ${-TH / 2})`}>
          {tiles}
          <rect x={misX} y={misY} width={TW} height={TH} fill={pal.forestDeep} />
          <rect width={TW} height={TH} fill={pal.paper} />
          <Skyline morph={() => 1} lit={1} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: margin, top: 1190}}>
        <Lines in={B.final.text.in} out={B.total + 10} lines={copy.closing} />
      </div>
    </AbsoluteFill>
  );
};
