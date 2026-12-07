import React from 'react';
import { Composition, Still } from 'remotion';
import { Reel } from './Reel';
import { AvatarLab } from './AvatarLab';
import { defaultProps, FPS, H, T, W } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={T.total} fps={FPS} width={W} height={H} defaultProps={defaultProps} />
    <Composition id="AvatarLab" component={AvatarLab} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
