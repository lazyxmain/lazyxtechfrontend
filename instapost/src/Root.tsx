import React from 'react';
import { Composition, Still } from 'remotion';
import { Reel } from './Reel';
import { AvatarLab } from './AvatarLab';
import { Explainer, ExplainerProps } from './explainer/Explainer';
import { Neon, NeonProps } from './neon/Neon';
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

const neonDefault: NeonProps = {
  keyword: 'RESTAURANT', accent: '#04CFA5', ctaWord: 'WEBSITE', handle: '@lazyxtech1', durationInFrames: 900,
  beats: [
    { kind: 'hook', from: 0, to: 110, title: '' },
    { kind: 'problem', from: 110, to: 300, title: 'Manual kaam', items: ['Register', 'Calls', 'Commission'] },
    { kind: 'step', from: 300, to: 480, step: 1, title: 'Apni website', widget: 'menu', data: { items: ['Paneer tikka|🍢', 'Veg biryani|🍛', 'Lassi|🥛'] } },
    { kind: 'step', from: 480, to: 640, step: 2, title: 'Live dashboard', widget: 'dashboard' },
    { kind: 'outro', from: 640, to: 900, title: 'Restaurant system' },
  ],
  captions: [{ text: 'Agar main aapka', from: 0, to: 40 }, { text: 'restaurant online chalata', from: 40, to: 100 }, { text: 'register mein orders', from: 120, to: 200 }],
};

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={T.total} fps={FPS} width={W} height={H} defaultProps={defaultProps} />
    <Composition id="Explainer" component={Explainer as any} durationInFrames={1200} fps={FPS} width={W} height={H} defaultProps={exDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 1200 })} />
    <Composition id="Neon" component={Neon as any} durationInFrames={900} fps={FPS} width={W} height={H} defaultProps={neonDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 900 })} />
    <Composition id="AvatarLab" component={AvatarLab} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
