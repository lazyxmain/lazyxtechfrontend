import React from 'react';
import { Pain } from '../theme';

const paths: Record<Pain['icon'], React.ReactNode> = {
  speed: (<><path d="M4 16a8 8 0 1 1 16 0" /><path d="m12 16 5-5" /><path d="M6 20h12" /></>),
  maze: (<><path d="M4 4h16v16H4z" /><path d="M4 9h11M9 14h11M9 14V9M15 9V4" /></>),
  shield: (<><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z" /><path d="m9 9 6 6M15 9l-6 6" /></>),
  phone: (<><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M10 18h4M9 8l6 6M15 8l-6 6" /></>),
  search: (<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.8-4.8M8 8l5 5M13 8l-5 5" /></>),
  cursor: (<><path d="M5 3l14 7-6 2-2 6L5 3z" /><path d="M16 16l4 4" /></>),
};

export const Icon: React.FC<{ name: Pain['icon']; size: number; color: string; stroke?: number }> = ({ name, size, color, stroke = 1.8 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
);
