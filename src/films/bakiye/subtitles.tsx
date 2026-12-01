/**
 * BAKİYE — standart altyazı katmanı (script.ts → subs). Her zaman aynı yerde (alt bölüm, Reels arayüzünün üstü),
 * aynı biçimde, hareketsiz: kesmeyle girer ve çıkar. Kutu yok: kömür siyahı sans + kâğıt renginde kontur, yoğun duvar
 * dokusunda ve koyu karolarda da okunur.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {font} from '../../system/tokens';
import {pal} from './palette';
import {subs} from './script';

/** Bloğun alt kenarı (px): Reels arayüzünün kapattığı alt 400 px'in hemen üstü. */
const BOTTOM = 1500;
/** Okunurluk biçimi: true = kömür şerit üzerinde kâğıt renkli yazı (standart altyazı), false = konturlu yazı. */
const BOX = process.env.REMOTION_SUB_BOX !== '0';

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const s = subs.find((x) => f >= x.in && f <= x.out);
  if (!s) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: BOTTOM - s.lines.length * 60, textAlign: 'center'}}>
      {s.lines.map((l, i) => (
        <div key={i} style={{lineHeight: '60px'}}>
          {BOX ? (
            <span style={{fontFamily: font.sans, fontSize: 44, fontWeight: 600, color: pal.paper, background: pal.ink, padding: '3px 14px',
              boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', whiteSpace: 'nowrap'}}>
              {l}
            </span>
          ) : (
            <span style={{fontFamily: font.sans, fontSize: 46, fontWeight: 620, color: pal.ink, WebkitTextStroke: `11px ${pal.paper}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
              {l}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};
