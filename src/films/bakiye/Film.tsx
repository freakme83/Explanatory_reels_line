/**
 * BAKİYE — film (önizleme: üç kritik sahne art arda; kayıt gelince script.ts'teki B gerçek zamanlamayla değişir).
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SceneManhattan, SceneOpening, SceneSystem} from './scenes';
import {B} from './script';

export const BakiyeFilm: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={B.opening.start} durationInFrames={B.opening.end - B.opening.start}>
      <SceneOpening />
    </Sequence>
    <Sequence from={B.system.start} durationInFrames={B.system.end - B.system.start}>
      <SceneSystem />
    </Sequence>
    <Sequence from={B.manhattan.start} durationInFrames={B.manhattan.end - B.manhattan.start}>
      <SceneManhattan />
    </Sequence>
  </AbsoluteFill>
);
