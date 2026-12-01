/**
 * BAKİYE — film. Üç sahne: duvar (tek kesintisiz kamera), Manhattan, final. Zamanlar script.ts → B
 * (gerçek dış ses kaydının kelime zamanlarından).
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SceneFinale} from './finale';
import {SceneManhattan} from './manhattan';
import {SceneWall} from './wallscene';
import {Subtitles} from './subtitles';
import {B} from './script';

export const BakiyeFilm: React.FC = () => {
  const m = B.manhattan;
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={m.start}>
        <SceneWall />
      </Sequence>
      <Sequence from={m.start} durationInFrames={m.end - m.start}>
        <SceneManhattan figureOut={B.homes.out - m.start} />
      </Sequence>
      <Sequence from={0} durationInFrames={B.total} layout="none">
        <FinaleFrom from={B.final.start} />
      </Sequence>
      <Subtitles />
    </AbsoluteFill>
  );
};

/** Final sahnesi film karesiyle çalışır (Sequence ötelemesi yok): Manhattan'ın son karesinden devralır. */
const FinaleFrom: React.FC<{from: number}> = ({from}) => (
  <Sequence from={from} durationInFrames={B.total - from}>
    <Sequence from={-from}>
      <SceneFinale />
    </Sequence>
  </Sequence>
);
