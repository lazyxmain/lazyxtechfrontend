import React from 'react';
import { Composition, Still } from 'remotion';
import { Reel } from './Reel';
import { AvatarLab } from './AvatarLab';
import { Explainer, ExplainerProps } from './explainer/Explainer';
import { Neon, NeonProps } from './neon/Neon';
import { GlowUp, GlowProps } from './glowup/GlowUp';
import { Dot, DotProps } from './dot/Dot';
import { Quick, QuickProps } from './quick/Quick';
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

const dotDefault: DotProps = {
  beats: [
    { kind: 'hook', from: 0, to: 105 }, { kind: 'gone', from: 105, to: 200 }, { kind: 'intro', from: 200, to: 270 },
    { kind: 'words', from: 270, to: 400, words: ['websites', 'apps', 'brands'] }, { kind: 'ui', from: 400, to: 540 },
    { kind: 'grid', from: 540, to: 640 }, { kind: 'outro', from: 640, to: 820 },
  ],
  captions: [{ text: 'Teen second. Bas itna', from: 8, to: 50 }],
  ctaWord: 'WEBSITE', handle: '@lazyxtech1', brand: 'LazyXTech', durationInFrames: 820,
};
const glowDefault: GlowProps = {
  site: { name: 'CityCare Clinic', emoji: '🩺', color: '#14B8A6', tagline: 'Doctor se milna, ab ek tap door', services: ['General checkup', 'Dental care', 'Lab tests'], cta: 'Book appointment' },
  hookText: ['YE WEBSITE', 'ROZ PATIENTS', 'BHAGA RAHI THI'], ctaWord: 'WEBSITE', handle: '@lazyxtech1', durationInFrames: 600,
  beats: [
    { kind: 'hook', from: 0, to: 75 },
    { kind: 'problem', from: 75, to: 195, issues: ['Chhota text', 'Slow loading', 'No booking button'] },
    { kind: 'reveal', from: 195, to: 250 },
    { kind: 'feature', from: 250, to: 380, labels: ['Clean design', '1-tap booking', 'WhatsApp'] },
    { kind: 'result', from: 380, to: 450 },
    { kind: 'outro', from: 450, to: 600 },
  ],
  captions: [{ text: 'Chhota text, slow', from: 75, to: 120 }, { text: 'loading, aur appointment', from: 120, to: 160 }, { text: 'Toh humne ise', from: 195, to: 225 }, { text: 'Saaf design ek', from: 250, to: 300 }],
};

const quickDefault: QuickProps = {
  handle: '@lazyxtech1', durationInFrames: 150,
  scenes: [{ kind: 'text', from: 0, to: 75, theme: 'teal', lines: ['Google pe', 'apni *dukaan*', 'search karo'] }, { kind: 'cta', from: 75, to: 150, theme: 'night', lines: ['*Save* karo'] }],
};

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={T.total} fps={FPS} width={W} height={H} defaultProps={defaultProps} />
    <Composition id="Explainer" component={Explainer as any} durationInFrames={1200} fps={FPS} width={W} height={H} defaultProps={exDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 1200 })} />
    <Composition id="Neon" component={Neon as any} durationInFrames={900} fps={FPS} width={W} height={H} defaultProps={neonDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 900 })} />
    <Composition id="GlowUp" component={GlowUp as any} durationInFrames={600} fps={FPS} width={W} height={H} defaultProps={glowDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 600 })} />
    <Composition id="Dot" component={Dot as any} durationInFrames={1800} fps={60} width={W} height={H} defaultProps={dotDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: (props.durationInFrames || 900) * 2 })} />
    <Composition id="Quick" component={Quick as any} durationInFrames={150} fps={FPS} width={W} height={H} defaultProps={quickDefault as any}
      calculateMetadata={({ props }: { props: any }) => ({ durationInFrames: props.durationInFrames || 150 })} />
    <Composition id="AvatarLab" component={AvatarLab} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
