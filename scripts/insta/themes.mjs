/**
 * Visual themes so consecutive posts and reels never look the same.
 * Brand teal stays in every theme; background, pattern, layout and caption style rotate.
 */
export const THEMES = [
  { name: 'midnight', bg: '#07140F', bg2: '#0E2A23', ink: '#EAF7F3', muted: '#9CC2B8', body: '#cfe5df', accent: '#04CFA5', onAccent: '#03241c', glow: '4,207,165', glow2: '4,120,207', pattern: 'grid', align: 'left', cap: 'pill', head: 'top', trans: 'zoom' },
  { name: 'paper', light: true, bg: '#F3F7F5', bg2: '#E2EFEA', ink: '#0B1F1A', muted: '#4B6B63', body: '#24423A', accent: '#03A685', onAccent: '#FFFFFF', glow: '4,207,165', glow2: '255,196,77', pattern: 'dots', align: 'left', cap: 'underline', head: 'center', trans: 'slide' },
  { name: 'ocean', bg: '#081428', bg2: '#12264A', ink: '#EEF4FF', muted: '#9DB2D6', body: '#D4E0F5', accent: '#04CFA5', onAccent: '#04203a', glow: '43,108,255', glow2: '4,207,165', pattern: 'diagonal', align: 'center', cap: 'box', head: 'top', trans: 'slide' },
  { name: 'teal', bg: '#04CFA5', bg2: '#03B892', ink: '#04140F', muted: '#0D4A3C', body: '#06261E', accent: '#FFFFFF', onAccent: '#03826A', glow: '255,255,255', glow2: '0,80,60', pattern: 'rings', align: 'left', cap: 'dark', head: 'center', trans: 'zoom' },
  { name: 'charcoal', bg: '#111315', bg2: '#1C2023', ink: '#F5F5F5', muted: '#A3A9AE', body: '#DADDE0', accent: '#04CFA5', onAccent: '#06110E', glow: '4,207,165', glow2: '255,120,80', pattern: 'none', align: 'center', cap: 'yellow', head: 'center', trans: 'zoom' },
  { name: 'violet', bg: '#130F26', bg2: '#221A44', ink: '#F2EEFF', muted: '#B3A8D9', body: '#DCD5F5', accent: '#04CFA5', onAccent: '#08221c', glow: '140,90,255', glow2: '4,207,165', pattern: 'grid', align: 'left', cap: 'underline', head: 'top', trans: 'slide' },
];

/** Picks the next theme: never the same as the last few items, and posts/reels offset from each other. */
export function pickTheme(kind, usedCount) {
  if (process.env.INSTA_THEME) { const t = THEMES.find((x) => x.name === process.env.INSTA_THEME); if (t) return t; }
  const off = kind === 'reel' ? 3 : 0;
  return THEMES[(usedCount + off) % THEMES.length];
}

export function patternCss(t, size = 60) {
  const c = t.light || t.name === 'teal' ? 'rgba(4,40,30,.09)' : `rgba(${t.glow},.10)`;
  switch (t.pattern) {
    case 'dots': return `background-image:radial-gradient(${c} 2.5px,transparent 2.5px);background-size:${size / 1.5}px ${size / 1.5}px`;
    case 'diagonal': return `background-image:repeating-linear-gradient(45deg,${c} 0 2px,transparent 2px ${size / 2}px)`;
    case 'rings': return `background-image:repeating-radial-gradient(circle at 85% 10%,${c} 0 2px,transparent 2px ${size}px)`;
    case 'none': return '';
    default: return `background-image:linear-gradient(${c} 1px,transparent 1px),linear-gradient(90deg,${c} 1px,transparent 1px);background-size:${size}px ${size}px`;
  }
}
