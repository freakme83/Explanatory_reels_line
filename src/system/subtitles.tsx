/**
 * Standart altyazı katmanı (görüntüye gömülür; ilk kez Bakiye'de kullanıcı seçimiyle kuruldu).
 * Her zaman aynı yerde (alt kenar 1500 px, Reels arayüzünün üstü), aynı biçimde, hareketsiz: kesmeyle girer ve çıkar.
 * Kömür şerit üzerinde kâğıt renkli sans; en çok 2 satır × 42 karakter. Animasyonun parçası değildir, işaret listesi
 * denetimine girmez. İlke: dış ses o anda ekranda yazanı aşağı yukarı söylüyorsa o bölümde altyazı yoktur.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {color, font} from './tokens';

import {SUB_TOP, type Sub} from './subs';

export const Subtitles: React.FC<{subs: Sub[]}> = ({subs}) => {
  const f = useCurrentFrame();
  const s = subs.find((x) => f >= x.in && f <= x.out);
  if (!s) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: SUB_TOP(s.lines.length), textAlign: 'center'}}>
      {s.lines.map((l, i) => (
        <div key={i} style={{lineHeight: '60px'}}>
          <span style={{fontFamily: font.sans, fontSize: 44, fontWeight: 600, color: color.paper, background: color.ink, padding: '3px 14px', whiteSpace: 'nowrap'}}>{l}</span>
        </div>
      ))}
    </div>
  );
};
