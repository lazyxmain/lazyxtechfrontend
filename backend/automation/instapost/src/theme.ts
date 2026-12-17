export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const BEAT = 15; // 120 BPM at 30 fps

export const C = {
  accent: '#04CFA5',
  accent2: '#04E8BA',
  ink: '#F4FBF9',
  dark: '#04060C',
  dark2: '#0A1018',
  danger: '#FF4D5A',
  amber: '#FFB547',
  blue: '#3B6BFF',
  light: '#EFFFFB',
};

/** Scene boundaries in frames (all on bar lines: 1 bar = 60 frames). */
export const T = {
  hook: [0, 120] as const,
  problem: [120, 300] as const,
  solution: [300, 480] as const,
  brand: [480, 600] as const,
  total: 600,
};

export type Pain = { label: string; icon: 'speed' | 'maze' | 'shield' | 'phone' | 'search' | 'cursor' };
export type CaptionChunk = { text: string; from: number; to: number };
export type Look = { skin: string; hair: string; hoodie: string; hairStyle: 'short' | 'bun' | 'cap' };

export type Format = 'story' | 'type' | 'phone' | 'paper' | 'hero';
export const FORMATS: Format[] = ['story', 'type', 'phone', 'paper', 'hero'];

export type ReelProps = {
  seed: number;
  format?: Format;
  hook: { lines: string[]; emphasis: number }; // emphasis = index of the highlighted word group
  pains: Pain[];
  solution: { headline: string; chips: string[] };
  cta: { top: string; button: string; site: string };
  look: Look;
  world: 'window' | 'dashboard';
  captions: CaptionChunk[];
  hookAt?: number[];   // frames each hook word appears (from voice timings)
  painAt?: number[];   // local frames pains pop (problem scene)
};

export const defaultProps: ReelProps = {
  seed: 1,
  hook: { lines: ['WHY ARE', 'CUSTOMERS', 'LEAVING YOUR', 'WEBSITE?'], emphasis: 1 },
  pains: [
    { label: 'Slow to load', icon: 'speed' },
    { label: 'Confusing design', icon: 'maze' },
    { label: 'No trust', icon: 'shield' },
  ],
  solution: { headline: 'We build websites that keep customers', chips: ['Fast', 'Clear', 'Trusted'] },
  cta: { top: 'Ready to fix it?', button: 'DM “PROJECT”', site: 'lazyx.in' },
  look: { skin: '#C68642', hair: '#15121a', hoodie: '#04CFA5', hairStyle: 'short' },
  world: 'window',
  captions: [],
};
