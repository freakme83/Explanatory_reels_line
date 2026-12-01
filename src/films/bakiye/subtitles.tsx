/**
 * BAKİYE — gömülü altyazı katmanı (script.ts → subs). Kutu/kart yok: kömür siyahı sans, kâğıt renginde ince kontur
 * (paint-order) ile duvar dokusu ve koyu karolar üzerinde de okunur. Giriş/çıkış kısa yükselme + saydamlık.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {font} from '../../system/tokens';
import {ease, prog} from '../../system/motion';
import {pal} from './palette';
import {subs} from './script';

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {subs.map((s, i) => {
        const pin = prog(f, s.in, 6, ease.set);
        const pout = prog(f, s.out - 4, 5, ease.exit);
        if (pin === 0 || pout === 1) return null;
        const left = s.x !== undefined;
        return (
          <div key={i} style={{position: 'absolute', left: left ? s.x : 0, right: left ? undefined : 0, top: s.y - 32, textAlign: left ? 'left' : 'center',
            opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 10}px)`}}>
            <span style={{fontFamily: font.sans, fontSize: 50, fontWeight: 640, lineHeight: 1.25, letterSpacing: '-0.005em', color: pal.ink,
              WebkitTextStroke: `12px ${pal.paper}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
              {s.text}
            </span>
          </div>
        );
      })}
    </>
  );
};
