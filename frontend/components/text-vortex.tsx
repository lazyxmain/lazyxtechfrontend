'use client';

/**
 * Rings of letters spinning around a centre, like a tunnel of type.
 * Move the mouse through it and the letters scatter (same spring physics as our particle sculpture),
 * then drift back. Click and hold to pull the whole thing inward and spin it up; let go to burst it out.
 */
import { useEffect, useRef, useState, type MutableRefObject } from 'react';

const PHRASE = 'LAZYXTECH · WEBSITES · APPS · CUSTOM SOFTWARE · ';
const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

type G = { ring: number; a: number; ch: string; ox: number; oy: number; vx: number; vy: number; on: boolean };

export function TextVortex({ className = 'relative', color = '233,229,221', label = true, zoom }: { className?: string; color?: string; label?: boolean; zoom?: MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, rings: { r: number; fs: number; w: number }[] = [], gs: G[] = [];
    let raf = 0, last = 0, visible = true, hold = 0, holding = false, spin = 0;
    const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, in: false };

    const build = () => {
      dpr = Math.min(window.devicePixelRatio, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      const maxR = Math.hypot(W, H) * 0.62;
      rings = []; gs = [];
      let r = Math.max(18, Math.min(W, H) * 0.035), k = 0, p = 0;
      while (r < maxR && k < 40) {
        const fs = Math.max(7, Math.min(34, r * 0.105));
        rings.push({ r, fs, w: (k % 2 ? 1 : -1) * (0.22 / (1 + k * 0.08)) });
        const n = Math.max(8, Math.floor((Math.PI * 2 * r) / (fs * 0.82)));
        for (let i = 0; i < n; i++) {
          const ch = PHRASE[p++ % PHRASE.length];
          gs.push({ ring: k, a: (i / n) * Math.PI * 2, ch, ox: 0, oy: 0, vx: 0, vy: 0, on: ch !== ' ' && Math.random() > 0.18 });
        }
        r *= 1.13; k++;
      }
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(cv);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
    io.observe(cv);

    const pos = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const move = (e: PointerEvent) => {
      const [x, y] = pos(e);
      mouse.x = x; mouse.y = y; mouse.in = true;
      if (tip.current) tip.current.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
    };
    const down = (e: PointerEvent) => { holding = true; move(e); };
    const up = () => {
      if (holding && hold > 0.25) {
        // burst outwards
        const cx = W / 2, cy = H / 2;
        for (const g of gs) {
          const R = rings[g.ring].r, ang = g.a + spin * rings[g.ring].w * 10;
          const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
          const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
          const f = 900 * hold * (0.4 + Math.random());
          g.vx += (dx / l) * f; g.vy += (dy / l) * f;
        }
      }
      holding = false;
    };
    const leave = () => { mouse.in = false; mouse.x = mouse.y = -9999; holding = false; setHint(false); };
    const enter = () => setHint(true);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    cv.addEventListener('pointerleave', leave);
    cv.addEventListener('pointerenter', enter);

    function draw(ms: number) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
      last = ms;
      hold += ((holding ? 1 : 0) - hold) * Math.min(1, dt * (holding ? 2.2 : 4));
      if (!still) spin += dt * (1 + hold * 6);
      const cx = W / 2, cy = H / 2, Z = zoom ? zoom.current : 1;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);
      ctx!.textAlign = 'center';
      ctx!.textBaseline = 'middle';

      const mvx = mouse.x - mouse.px, mvy = mouse.y - mouse.py, speed = Math.min(60, Math.hypot(mvx, mvy));
      mouse.px = mouse.x; mouse.py = mouse.y;
      const RR = 110, damp = Math.exp(-3.4 * dt);
      let lastRing = -1;

      for (const g of gs) {
        const ring = rings[g.ring];
        if (g.ring !== lastRing) { ctx!.font = `500 ${ring.fs * Z}px ui-monospace, "JetBrains Mono", monospace`; lastRing = g.ring; }
        const pull = 1 - 0.55 * hold * (1 - g.ring / rings.length);
        const R = ring.r * pull * Z;
        const ang = g.a + spin * ring.w * 10 + hold * g.ring * 0.08;
        const bx = cx + Math.cos(ang) * R, by = cy + Math.sin(ang) * R;
        // scatter from the pointer
        if (mouse.in) {
          const x = bx + g.ox, y = by + g.oy, dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
          if (d < RR) {
            const f = (1 - d / RR) * (40 + speed * 26) * (0.5 + Math.random());
            g.vx += (dx / (d || 1)) * f + mvx * 4; g.vy += (dy / (d || 1)) * f + mvy * 4;
          }
        }
        g.vx = (g.vx - g.ox * 9 * dt) * damp; g.vy = (g.vy - g.oy * 9 * dt) * damp;
        g.ox += g.vx * dt; g.oy += g.vy * dt;
        if (!g.on) continue;
        const x = bx + g.ox, y = by + g.oy;
        if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
        const off = Math.min(1, Math.hypot(g.ox, g.oy) / 60);
        const ch = off > 0.3 || (hold > 0.3 && Math.random() < hold * 0.3) ? NOISE[(Math.random() * NOISE.length) | 0] : g.ch;
        const alpha = 0.35 + 0.65 * Math.min(1, g.ring / 6) - off * 0.2;
        ctx!.fillStyle = off > 0.2 ? `rgba(4,207,165,${0.9})` : `rgba(${color},${alpha})`;
        ctx!.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
        ctx!.rotate(ang + Math.PI / 2);
        ctx!.fillText(ch, 0, 0);
      }
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.fillStyle = `rgba(${color},0.9)`;
      if (Z < 1.05) { ctx!.beginPath(); ctx!.arc(cx, cy, 4 + hold * 6, 0, Math.PI * 2); ctx!.fill(); }
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up); cv.removeEventListener('pointerleave', leave); cv.removeEventListener('pointerenter', enter);
    };
  }, [color]);

  return (
    <div className={`overflow-hidden ${className}`}>
      <canvas ref={ref} className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y select-none" aria-hidden="true" />
      {label && (
        <div ref={tip} className={`pointer-events-none absolute left-0 top-0 rounded-[3px] bg-white px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#1b1b19] transition-opacity ${hint ? 'opacity-100' : 'opacity-0'}`}>
          Click &amp; hold
        </div>
      )}
    </div>
  );
}
