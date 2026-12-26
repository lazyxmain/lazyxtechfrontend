'use client';

/**
 * Interactive 3D particle sculpture for the hero.
 * Thousands of points sit on the surface of a shape (a friendly robot head, a phone,
 * a browser window, code brackets, a globe) and morph from one to the next.
 * Move the mouse (or drag a finger) over it and the particles scatter, then drift back.
 * Plain WebGL, no libraries. Falls back to nothing if WebGL is missing.
 */
import { useEffect, useRef, useState } from 'react';

type V3 = [number, number, number];
type SDF = (p: V3) => number;

const LABELS = ['Hi, I am LazyX bot', 'Mobile apps', 'Websites', 'Custom software', 'Clients worldwide'];

const len = Math.hypot;
function seg(p: V3, a: V3, b: V3, r: number) {
  const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2];
  const u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2];
  const t = Math.max(0, Math.min(1, (x * u + y * v + z * w) / (u * u + v * v + w * w)));
  return len(x - u * t, y - v * t, z - w * t) - r;
}
function rbox(p: V3, b: V3, r: number) {
  const q = [Math.abs(p[0]) - b[0] + r, Math.abs(p[1]) - b[1] + r, Math.abs(p[2]) - b[2] + r];
  return len(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - r;
}

/* A friendly robot head: rounded head, dark visor with two glowing eyes and a smile, antenna, ears. */
const EYES: V3[] = [[-0.32, 0.02, 0.6], [0.32, 0.02, 0.6]];
const SMILE: V3[] = [[-0.26, -0.2, 0.6], [-0.1, -0.28, 0.6], [0.1, -0.28, 0.6], [0.26, -0.2, 0.6]];
const smileD = (p: V3) => Math.min(seg(p, SMILE[0], SMILE[1], 0.04), seg(p, SMILE[1], SMILE[2], 0.04), seg(p, SMILE[2], SMILE[3], 0.04));
const eyeD = (p: V3) => Math.min(...EYES.map((e) => len(p[0] - e[0], p[1] - e[1], p[2] - e[2]) - 0.15));
const robot: SDF & { tint?: (p: V3) => number | null } = (q) => {
  const p: V3 = [q[0], q[1] + 0.2, q[2]];
  let d = rbox(p, [0.92, 0.74, 0.5], 0.38);
  d = Math.min(d, rbox([p[0], p[1] + 0.06, p[2] - 0.48], [0.72, 0.4, 0.06], 0.22));
  d = Math.min(d, eyeD(p), smileD(p));
  d = Math.min(d, seg(p, [0, 0.74, 0], [0, 1.08, 0], 0.045), len(p[0], p[1] - 1.17, p[2]) - 0.11);
  d = Math.min(d, rbox([Math.abs(p[0]) - 0.98, p[1], p[2]], [0.1, 0.24, 0.24], 0.08));
  return d;
};
robot.tint = (q) => {
  const p: V3 = [q[0], q[1] + 0.2, q[2]];
  if (eyeD(p) < 0.02 || len(p[0], p[1] - 1.17, p[2]) < 0.13) return 0.95 + Math.random() * 0.05;
  if (smileD(p) < 0.02) return 0.85;
  if (p[2] > 0.5 && Math.abs(p[0]) < 0.8 && Math.abs(p[1] + 0.06) < 0.48) return -1; // visor: kept sparse so it reads dark
  return Math.random() * 0.25;
};
/* Phone: rounded slab with a recessed screen and a notch. */
const phone: SDF = (p) => {
  let d = rbox(p, [0.62, 1.2, 0.09], 0.16);
  const screen = rbox([p[0], p[1] + 0.02, p[2] - 0.1], [0.53, 1.06, 0.03], 0.08);
  d = Math.max(d, -screen);
  return Math.min(d, rbox([p[0], p[1] - 0.96, p[2] - 0.07], [0.14, 0.03, 0.02], 0.02));
};
/* Browser window: thin panel, a top bar and a few content blocks. */
const browser: SDF = (p) => {
  let d = rbox(p, [1.25, 0.85, 0.05], 0.08);
  d = Math.min(d, rbox([p[0], p[1] - 0.66, p[2] - 0.06], [1.17, 0.08, 0.03], 0.03));
  d = Math.min(d, rbox([p[0] + 0.5, p[1] - 0.12, p[2] - 0.08], [0.58, 0.32, 0.05], 0.04));
  d = Math.min(d, rbox([p[0] - 0.72, p[1] - 0.12, p[2] - 0.08], [0.38, 0.32, 0.05], 0.04));
  d = Math.min(d, rbox([p[0], p[1] + 0.55, p[2] - 0.08], [1.08, 0.13, 0.05], 0.04));
  return d;
};
/* </> */
const code: SDF = (p) => {
  const l = Math.min(seg(p, [-0.6, 0.6, 0], [-1.25, 0, 0], 0.13), seg(p, [-1.25, 0, 0], [-0.6, -0.6, 0], 0.13));
  const r = Math.min(seg(p, [0.6, 0.6, 0], [1.25, 0, 0], 0.13), seg(p, [1.25, 0, 0], [0.6, -0.6, 0], 0.13));
  return Math.min(l, r, seg(p, [0.28, 0.85, 0], [-0.28, -0.85, 0], 0.13));
};
const globe: SDF = (p) => len(p[0], p[1], p[2]) - 1.05;

const SHAPES: SDF[] = [robot, phone, browser, code, globe];
/* palette for the dark panels: mint highlights to the LazyX brand green */
const PAL: [string, string][] = [
  ['#f4fffb', '#04CFA5'],
  ['#ffffff', '#04CFA5'],
  ['#03a383', '#9af5df'],
  ['#e8f5f1', '#04CFA5'],
  ['#04CFA5', '#c9fbe9'],
];

function sample(f: SDF, pal: [string, string], N: number, isGlobe: boolean) {
  const P = new Float32Array(N * 3), C = new Float32Array(N * 3), G = new Float32Array(N * 3);
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);
  const A = rgb(pal[0]), B = rgb(pal[1]), e = 0.004;
  let n = 0, guard = 0;
  while (n < N && guard++ < N * 400) {
    let p: V3 = [Math.random() * 3 - 1.5, Math.random() * 3 - 1.5, Math.random() * 1.6 - 0.8];
    if (isGlobe) p = [Math.random() * 2.4 - 1.2, Math.random() * 2.4 - 1.2, Math.random() * 2.4 - 1.2];
    let d = f(p);
    if (Math.abs(d) > 0.25) continue;
    let g: number[] = [0, 0, 1];
    for (let k = 0; k < 3; k++) {
      g = [f([p[0] + e, p[1], p[2]]) - d, f([p[0], p[1] + e, p[2]]) - d, f([p[0], p[1], p[2] + e]) - d];
      const m = len(g[0], g[1], g[2]) || 1;
      g = g.map((v) => v / m);
      p = [p[0] - g[0] * d, p[1] - g[1] * d, p[2] - g[2] * d];
      d = f(p);
    }
    if (Math.abs(d) > 0.01) continue;
    let t = Math.random() * 0.75;
    const tint = (f as { tint?: (p: V3) => number | null }).tint;
    const tv = tint ? tint(p) : null;
    if (tv === -1) { if (Math.random() < 0.85) continue; t = 0.5; } else if (tv !== null) t = tv;
    if (isGlobe) {
      // continents-ish bands + latitude lines
      const lat = Math.asin(Math.max(-1, Math.min(1, p[1] / 1.05)));
      const lon = Math.atan2(p[2], p[0]);
      const land = Math.sin(lon * 3 + Math.sin(lat * 4) * 1.5) * Math.cos(lat * 2.2) > 0.25;
      const line = Math.abs(Math.sin(lat * 9)) < 0.06 || Math.abs(Math.sin(lon * 6)) < 0.04;
      t = land ? 0.85 + t * 0.15 : line ? 0.6 : t * 0.25;
      if (!land && !line && Math.random() < 0.55) continue;
    }
    const fuzz = Math.random() < 0.05 ? Math.random() * 0.07 : Math.random() * 0.006;
    for (let i = 0; i < 3; i++) {
      P[n * 3 + i] = p[i] + g[i] * fuzz;
      G[n * 3 + i] = g[i];
      C[n * 3 + i] = A[i] + (B[i] - A[i]) * t;
    }
    n++;
  }
  return [P, C, G];
}

export function ParticleHero({ className = '', shape, hideLabel = false }: { className?: string; shape?: number; hideLabel?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [label, setLabel] = useState(0);
  /* When `shape` is set, morph to it; otherwise cycle on a timer. */
  const shapeRef = useRef<number | undefined>(shape);
  shapeRef.current = shape;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: true, alpha: true });
    if (!gl) return;
    // On phones, use the lightweight CSS artwork below instead of starting WebGL.
    // This avoids compiling shaders and sampling five 3D shapes on the main thread.
    const small = window.matchMedia('(max-width: 759px)').matches;
    if (small) return;
    // Keep the desktop sculpture visually rich while cutting CPU/GPU work substantially.
    const N = 6000;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shapes = SHAPES.map((f, i) => sample(f, PAL[i], N, f === globe));

    const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, `
attribute vec3 a,b,ca,cb,na,nb;attribute float r;attribute vec2 o;
uniform float m,t,asp,s,dpr,ry,rx;varying vec3 col;varying float al;
void main(){
 float k=clamp(m,0.,1.);k=k*k*(3.-2.*k);
 vec3 p=mix(a,b,k)+.008*vec3(sin(t*2.+r*60.),cos(t*1.7+r*40.),sin(t+r*20.));
 vec3 n=normalize(mix(na,nb,k)+.0001);
 mat2 Y=mat2(cos(ry),sin(ry),-sin(ry),cos(ry));mat2 X=mat2(cos(rx),sin(rx),-sin(rx),cos(rx));
 p.xz=Y*p.xz;n.xz=Y*n.xz;p.yz=X*p.yz;n.yz=X*n.yz;
 float w=4./(4.-p.z);
 vec2 q=vec2(p.x*w*s/asp,p.y*w*s)+o/vec2(asp,1.);
 gl_Position=vec4(q,clamp(-p.z*.3,-1.,1.),1.);
 gl_PointSize=(2.2+2.6*fract(r*13.))*w*dpr;
 vec3 L=normalize(vec3(-.5,.65,.6));
 float dif=max(dot(n,L),0.),spec=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),28.);
 float sc=min(length(o)*2.,1.);
 col=mix(ca,cb,k)*(.55+.65*dif)+spec*.3;
 col=mix(col,vec3(.016,.81,.647),sc*.6);
 al=.75+.25*dif;
}`));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec3 col;varying float al;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(col,al*smoothstep(.5,.2,d));}`));
    gl.linkProgram(pr);
    gl.useProgram(pr);

    const buf = (d: Float32Array) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    const B = shapes.map((s) => s.map(buf));
    const R = buf(Float32Array.from({ length: N }, Math.random));
    const at = (n: string, b: WebGLBuffer, z: number) => { const l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 0, 0); };
    const U: Record<string, WebGLUniformLocation | null> = {};
    ['m', 't', 'asp', 's', 'dpr', 'ry', 'rx'].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));

    const O = new Float32Array(N * 2), V = new Float32Array(N * 2), OB = buf(O);
    const view = { ry: 0, rx: 0, s: 0.62, asp: 1 };
    let from = 0, to = 0, m = 1, last = 0, lastDraw = 0, prev: number[] | null = null, raf = 0, visible = true;
    let stroke: number[][][] = [];
    let tilt = [0, 0];

    const pt = (e: { clientX: number; clientY: number }) => {
      const r = cv.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width * 2 - 1) * view.asp, 1 - (e.clientY - r.top) / r.height * 2];
    };
    const onMove = (e: PointerEvent) => {
      const q = pt(e);
      tilt = [q[0] / view.asp, q[1]];
      if (prev && stroke.length < 8) stroke.push([prev, q]);
      prev = q;
    };
    const onLeave = () => { prev = null; tilt = [0, 0]; };
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') prev = null; });

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); }, { threshold: 0 });
    io.observe(cv);

    let next = 4200, shapeIdx = 0;

    function physics(dt: number) {
      const P = shapes[m < 0.5 ? from : to][0];
      const c = Math.cos(view.ry), sn = Math.sin(view.ry), RR = 0.12;
      for (const [a, b] of stroke) {
        const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
        if (l2 < 1e-7) continue;
        const l = Math.sqrt(l2), speed = Math.min(2.8, 0.8 + l * 14);
        for (let i = 0; i < N; i++) {
          const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
          const X = c * x - sn * z, Z = sn * x + c * z, w = (4 / (4 - Z)) * view.s;
          const px = X * w + O[i * 2], py = y * w + O[i * 2 + 1];
          const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l2));
          const ex = px - a[0] - dx * t, ey = py - a[1] - dy * t, d = ex * ex + ey * ey;
          if (d < RR * RR) {
            const ang = Math.random() * 6.283, f = (1 - Math.sqrt(d) / RR) * speed * (0.35 + Math.random());
            V[i * 2] += (Math.cos(ang) + (dx / l) * 0.8) * f;
            V[i * 2 + 1] += (Math.sin(ang) + (dy / l) * 0.8) * f;
          }
        }
      }
      stroke = [];
      const damp = Math.exp(-3.2 * dt);
      for (let i = 0; i < N * 2; i++) { V[i] = (V[i] - O[i] * 5 * dt) * damp; O[i] += V[i] * dt; }
      gl!.bindBuffer(gl!.ARRAY_BUFFER, OB);
      gl!.bufferData(gl!.ARRAY_BUFFER, O, gl!.DYNAMIC_DRAW);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    function draw(ms: number) {
      raf = 0;
      if (!visible) return;
      // 30fps is sufficient for this ambient particle effect and halves frame work.
      if (ms - lastDraw < 1000 / 30) { raf = requestAnimationFrame(draw); return; }
      lastDraw = ms;
      const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
      last = ms;
      const want = shapeRef.current;
      if (want !== undefined) {
        if (want !== to && m >= 1) { from = to; to = want; shapeIdx = want; m = 0; next = 4600; setLabel(want); }
      } else if (!still) {
        next -= dt * 1000;
        if (next <= 0 && m >= 1) {
          shapeIdx = (shapeIdx + 1) % SHAPES.length;
          from = to; to = shapeIdx; m = 0; next = 4600;
          setLabel(shapeIdx);
        }
      }
      m = still ? 1 : Math.min(1, m + dt / 1.3);
      const d = Math.min(window.devicePixelRatio, 1.5), w = (cv!.clientWidth * d) | 0, h = (cv!.clientHeight * d) | 0;
      if (cv!.width !== w || cv!.height !== h) { cv!.width = w; cv!.height = h; gl!.viewport(0, 0, w, h); }
      view.asp = w / h;
      view.s = Math.min(small ? 0.6 : 0.8, view.asp * 0.5);
      view.ry += ((still ? 0 : Math.sin(ms * 0.0004) * 0.35 + tilt[0] * 0.5) - view.ry) * 0.06;
      view.rx += ((still ? 0 : -tilt[1] * 0.3) - view.rx) * 0.06;
      gl!.uniform1f(U.m, m); gl!.uniform1f(U.t, still ? 0 : ms / 1000); gl!.uniform1f(U.asp, view.asp);
      gl!.uniform1f(U.dpr, d); gl!.uniform1f(U.s, view.s); gl!.uniform1f(U.ry, view.ry); gl!.uniform1f(U.rx, view.rx);
      physics(dt);
      at('a', B[from][0], 3); at('ca', B[from][1], 3); at('na', B[from][2], 3);
      at('b', B[to][0], 3); at('cb', B[to][1], 3); at('nb', B[to][2], 3);
      at('r', R, 1); at('o', OB, 2);
      gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
      gl!.drawArrays(gl!.POINTS, 0, N);
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <canvas ref={ref} className="particle-stage-canvas absolute inset-0 h-full w-full touch-pan-y" aria-hidden="true" />
      <div className="particle-mobile-fallback" aria-hidden="true">
        <div className="particle-mobile-orbit">
          <span className="particle-mobile-core">LX</span>
          <i className="particle-mobile-dot" />
        </div>
      </div>
      {!hideLabel && <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-[5px] bg-white/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide text-white/80 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-lime" />
        <span key={label} className="animate-[fadeIn_.5s_ease]">{LABELS[label]}</span>
        <span className="hidden text-white/50 sm:inline">· move your mouse to scatter</span>
      </div>}
    </div>
  );
}
