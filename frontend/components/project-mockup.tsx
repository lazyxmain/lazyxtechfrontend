/**
 * Hand-drawn UI mockups for each project (pure HTML/CSS, no screenshots).
 * They show the kind of screen each product has, not a copy of it.
 */
const bar = (w: string, c = 'bg-foreground/20') => <div className={`h-1.5 rounded-full ${c}`} style={{ width: w }} />;

function Shell({ children, side, tint }: { children: React.ReactNode; side: string; tint: string }) {
  return (
    <div className="flex h-full w-full overflow-hidden bg-white text-[10px]">
      <div className={`flex w-[22%] flex-col gap-2 p-3 ${side}`}>
        <div className={`mb-2 h-4 w-4 rounded-md ${tint}`} />
        {[70, 55, 62, 48, 58].map((w, i) => <div key={i} className={`h-1.5 rounded-full ${i === 1 ? 'bg-white/90' : 'bg-white/40'}`} style={{ width: `${w}%` }} />)}
      </div>
      <div className="flex-1 p-3.5">{children}</div>
    </div>
  );
}

function Education() {
  return (
    <Shell side="bg-[#1e3a8a]" tint="bg-amber-300">
      <div className="flex items-center justify-between">{bar('34%', 'bg-foreground/70')}<div className="h-4 w-4 rounded-full bg-amber-300" /></div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {['bg-sky-100', 'bg-amber-100', 'bg-emerald-100'].map((c, i) => (
          <div key={i} className={`rounded-lg p-2 ${c}`}>
            <div className="h-1.5 w-1/2 rounded bg-foreground/40" />
            <div className="mt-2 h-3 w-2/3 rounded bg-foreground/70" />
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {[82, 64, 45, 91].map((p, i) => (
          <div key={i} className="flex items-center gap-2 rounded-lg border border-foreground/10 p-2">
            <div className="h-5 w-5 rounded bg-[#1e3a8a]/80" />
            <div className="flex-1">
              {bar('50%', 'bg-foreground/50')}
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full origin-left rounded-full bg-amber-400 transition-transform duration-1000 group-hover:scale-x-110" style={{ width: `${p}%` }} /></div>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Hrm() {
  return (
    <Shell side="bg-[#5b4ee8]" tint="bg-white">
      <div className="flex items-center justify-between">{bar('30%', 'bg-foreground/70')}<div className="flex -space-x-1">{['bg-pink-300', 'bg-sky-300', 'bg-amber-300'].map((c) => <div key={c} className={`h-4 w-4 rounded-full border border-white ${c}`} />)}</div></div>
      <div className="mt-3 grid grid-cols-[1.3fr_1fr] gap-2">
        <div className="rounded-lg border border-foreground/10 p-2">
          <div className="h-1.5 w-1/3 rounded bg-foreground/40" />
          <div className="mt-2 grid grid-cols-10 gap-[3px]">
            {Array.from({ length: 40 }, (_, i) => (
              <div key={i} className={`aspect-square rounded-[2px] ${i % 7 === 3 ? 'bg-rose-300' : i % 5 === 0 ? 'bg-[#5b4ee8]/30' : 'bg-[#5b4ee8]'}`} />
            ))}
          </div>
        </div>
        <div className="flex items-end gap-1.5 rounded-lg border border-foreground/10 p-2">
          {[40, 65, 50, 80, 60, 90].map((h, i) => <div key={i} className="flex-1 origin-bottom rounded-t bg-[#5b4ee8]/80 transition-transform duration-700 group-hover:scale-y-110" style={{ height: `${h}%` }} />)}
        </div>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {['bg-pink-200', 'bg-sky-200', 'bg-amber-200'].map((c, i) => (
          <div key={c} className="flex items-center gap-2 rounded-lg border border-foreground/10 px-2 py-1.5">
            <div className={`h-4 w-4 rounded-full ${c}`} />{bar(`${40 - i * 6}%`, 'bg-foreground/50')}
            <span className={`ml-auto rounded-full px-1.5 py-0.5 text-[8px] font-semibold ${i === 1 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{i === 1 ? 'Leave' : 'Present'}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Hotel() {
  const rooms = ['o', 'a', 'o', 'c', 'a', 'o', 'a', 'a', 'o', 'c', 'o', 'a'];
  const col: Record<string, string> = { o: 'bg-sky-500 text-white', a: 'bg-emerald-100 text-emerald-700', c: 'bg-amber-100 text-amber-700' };
  return (
    <Shell side="bg-[#0f172a]" tint="bg-sky-400">
      <div className="flex items-center justify-between">{bar('36%', 'bg-foreground/70')}<div className="rounded-full bg-sky-500 px-2 py-0.5 text-[8px] font-semibold text-white">+ Booking</div></div>
      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {rooms.map((r, i) => <div key={i} className={`flex aspect-[4/3] items-center justify-center rounded-md text-[8px] font-bold ${col[r]}`}>{101 + i}</div>)}
      </div>
      <div className="mt-3 space-y-1.5 rounded-lg border border-foreground/10 p-2">
        {[[5, 45, 'bg-sky-400'], [30, 40, 'bg-violet-400'], [12, 60, 'bg-emerald-400']].map(([l, w, c], i) => (
          <div key={i} className="relative h-3 rounded bg-foreground/5">
            <div className={`absolute inset-y-0 rounded ${c} transition-transform duration-700 group-hover:translate-x-1`} style={{ left: `${l}%`, width: `${w}%` }} />
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Neuro() {
  return (
    <div className="h-full w-full overflow-hidden bg-gradient-to-br from-[#0b1a3a] via-[#0d2550] to-[#06112a] p-4 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5"><div className="h-4 w-4 rounded-full border border-white/70" />{bar('44px', 'bg-white/70')}</div>
        <div className="flex gap-2">{[24, 30, 22].map((w) => <div key={w} className="h-1.5 rounded bg-white/40" style={{ width: w }} />)}</div>
        <div className="rounded-full border border-white/40 px-2 py-0.5 text-[7px]">CONTACT</div>
      </div>
      <div className="mt-6 grid grid-cols-[1.1fr_1fr] gap-4">
        <div>
          <div className="h-3.5 w-[90%] rounded bg-white" /><div className="mt-1.5 h-3.5 w-[70%] rounded bg-white" /><div className="mt-1.5 h-3.5 w-[50%] rounded bg-white" />
          <div className="mt-3 h-1.5 w-[85%] rounded bg-white/40" /><div className="mt-1 h-1.5 w-[65%] rounded bg-white/40" />
          <div className="mt-3 flex gap-1.5"><div className="h-4 w-14 rounded-sm bg-white" /><div className="h-4 w-12 rounded-sm border border-white/50" /></div>
        </div>
        <div className="grid grid-cols-2 gap-1">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="flex h-6 items-center justify-between rounded-sm border border-white/15 bg-white/[0.04] px-1.5 transition-colors duration-500 group-hover:border-sky-300/50"><div className="h-1 w-8 rounded bg-white/60" /><div className="h-1 w-1 rounded-full bg-sky-300" /></div>)}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-4 gap-1.5 border-t border-white/10 pt-3">
        {[0, 1, 2, 3].map((i) => <div key={i}><div className="h-3 w-8 rounded bg-sky-300" /><div className="mt-1 h-1 w-10 rounded bg-white/30" /></div>)}
      </div>
    </div>
  );
}

export function ProjectMockup({ slug }: { slug: string }) {
  if (slug === 'bakhul-education') return <Education />;
  if (slug === 'bakhul-hrm') return <Hrm />;
  if (slug === 'bakhul-hospitality') return <Hotel />;
  return <Neuro />;
}
