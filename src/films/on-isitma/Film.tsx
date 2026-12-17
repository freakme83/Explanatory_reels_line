/**
 * ÖN ISITMA — film. Sahneler sırayla; zamanlar script.ts'teki B'den (gerçek dış ses kaydından türetilmiş).
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {color, margin, type} from '../../system/tokens';
import {Fade, Lines} from '../../system/type';
import {DIVE, GEAR_CELLS, SceneFinal, SceneGear, SceneMaterial, SceneParticles, SceneV60, diveIris, gearEnter, gearExit, matExit, matIn, tempTagPos} from './scenes';
import {Subtitles} from '../../system/subtitles';
import {B, copy, subs} from './script';

const Seq: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={from} durationInFrames={to - from}>
    {children}
  </Sequence>
);

const unit = {...type.unit, color: color.ink, whiteSpace: 'nowrap' as const};
/** Sağa yaslı küçük etiket. */
const RightTag: React.FC<{y: number; in: number; out: number; children: React.ReactNode}> = ({y, in: a, out, children}) => (
  <div style={{position: 'absolute', right: margin, top: y}}>
    <Fade in={a} out={out} style={unit}>
      {children}
    </Fade>
  </div>
);

export const OnIsitmaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const v = B.v60;
  const iris = diveIris(f);
  const pours = [v.ilk, v.pour2, v.pour3, v.dive];
  const ge = gearExit(f);
  const mi = matIn(f);
  const mx = matExit(f);
  const matY = (1 - mi) * 1700 - mx * 1900;
  return (
    <AbsoluteFill style={{background: color.paper}}>
      <Seq from={0} to={v.diveEnd}>
        <SceneV60 from={0} />
      </Seq>
      <Seq from={B.part.start} to={B.part.end}>
        <AbsoluteFill style={iris.done ? undefined : {clipPath: `circle(${iris.r.toFixed(1)}px at ${DIVE.x}px ${DIVE.y}px)`}}>
          <SceneParticles from={B.part.start} />
        </AbsoluteFill>
      </Seq>
      <Seq from={B.gear.start} to={B.gear.end}>
        <SceneGear from={B.gear.start} />
      </Seq>
      <Seq from={B.mat.start} to={B.mat.end}>
        <SceneMaterial from={B.mat.start} />
      </Seq>
      <Seq from={B.fin.start} to={B.total}>
        <SceneFinal from={B.fin.start} />
      </Seq>

      {/* ekran metni: açılış sorusu ve final */}
      <div style={{position: 'absolute', left: margin, top: 290}}>
        <Lines in={-22} out={B.hook.out} lines={copy.hook} />
      </div>
      <div style={{position: 'absolute', left: margin, top: 290}}>
        <Lines in={B.fin.text.in} out={B.total + 10} lines={copy.closing} />
      </div>

      {/* etiketler (veri): döküş sırası, yatak sıcaklığı, ekipman adları, malzeme */}
      {copy.pours.map((t, i) => (
        <RightTag key={t} y={1290} in={pours[i]} out={pours[i + 1] - 10}>
          {t}
        </RightTag>
      ))}
      <RightTag y={1290} in={B.fin.push + 20} out={B.fin.pull}>
        {copy.pours[0]}
      </RightTag>
      {f >= B.part.start && f < B.part.end
        ? (['serin', 'sicak'] as const).map((m, i) => {
            const p = tempTagPos(f, m);
            return (
              <div key={m} style={{position: 'absolute', left: p.x, top: p.y}}>
                <Fade in={v.diveEnd} out={B.part.end + 20} style={unit}>
                  {copy.temps[i]}
                </Fade>
              </div>
            );
          })
        : null}
      {f >= B.gear.start && f < B.gear.end
        ? GEAR_CELLS.map((c, i) => {
            const e = gearEnter(f, i);
            const y = c.y + (i < 4 ? 315 : 285) + (1 - e) * 1400 - ge * 1500;
            return (
              <div key={i} style={{...unit, position: 'absolute', left: c.x - 300, width: 600, textAlign: 'center', top: y}}>
                {copy.gear[i]}
              </div>
            );
          })
        : null}
      {f >= B.mat.start && f < B.mat.end
        ? [
            {t: copy.gear[0], y: 880},
            {t: copy.gear[3], y: 1600},
          ].map((m) => (
            <div key={m.t} style={{...unit, position: 'absolute', right: margin, top: m.y + matY}}>
              {m.t}
            </div>
          ))
        : null}
      <Subtitles subs={subs} />
    </AbsoluteFill>
  );
};
