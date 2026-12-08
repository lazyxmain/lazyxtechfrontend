import React from 'react';
import { Composition, Still } from 'remotion';
import { Reel } from './Reel';
import { AvatarLab } from './AvatarLab';
import { Explainer, ExplainerProps } from './explainer/Explainer';
import { defaultProps, FPS, H, T, W } from './theme';

const exDefault: ExplainerProps = {
  set: 'cafe', durationInFrames: 900, hookLines: ['Agar main ek cafe ki', 'website banata', 'toh aise banata'], cta: { button: 'DM “PROJECT”', site: 'lazyx.in' },
  cast: [
    { skin: '#C68642', hair: '#1b1410', shirt: '#04CFA5', pants: '#22324a', shoes: '#f5f5f5', hairStyle: 'short' },
    { skin: '#E0AC69', hair: '#2a1a12', shirt: '#FF7A59', pants: '#3b2a4a', shoes: '#222', hairStyle: 'long' },
    { skin: '#8D5524', hair: '#111', shirt: '#7C5CFF', pants: '#1d2a3a', shoes: '#fff', hairStyle: 'curly' },
  ],
  beats: [
    { kind: 'hook', from: 0, to: 120, title: '' },
    { kind: 'step', from: 120, to: 300, step: 1, title: 'Photo wala menu', widget: 'menu', data: { items: ['Cappuccino|☕', 'Cold coffee|🧋', 'Sandwich|🥪'] } },
    { kind: 'step', from: 300, to: 480, step: 2, title: 'WhatsApp order', widget: 'whatsapp', data: { chat: ['2 cappuccino please', 'Ready in 10 min!', 'Order confirmed ✅'] } },
    { kind: 'step', from: 480, to: 660, step: 3, title: 'Table booking', widget: 'booking' },
    { kind: 'outro', from: 660, to: 900, title: 'Cafe website plan' },
  ],
  captions: [{ text: 'AGAR MAIN EK CAFE KI WEBSITE BANATA', from: 0, to: 110 }, { text: 'PHOTO WALA MENU', from: 130, to: 250 }],
  talk: [[0, 100], [130, 260], [310, 440]],
};

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={T.total} fps={FPS} width={W} height={H} defaultProps={defaultProps} />
    <Composition id="Explainer" component={Explainer as any} durationInFrames={1200} fps={FPS} width={W} height={H} defaultProps={exDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 1200 })} />
    <Composition id="AvatarLab" component={AvatarLab} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
