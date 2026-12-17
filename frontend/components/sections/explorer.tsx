'use client';

/**
 * Our projects as a full-screen code editor: file tree, a README per project with line numbers,
 * a live UI preview tab, and a terminal you can actually type in (try: help, ls, open hrm, quote).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, FileText, Folder, Monitor, GitBranch } from 'lucide-react';
import { PROJECTS, projectHost } from '@/lib/projects';
import { ProjectMockup } from '@/components/project-mockup';
import { Lines } from '@/components/fx/lines';
import { COMPANY } from '@/lib/site';
import { cn } from '@/lib/utils';

type Line = { t: string; c?: 'cmd' | 'ok' | 'dim' | 'link'; href?: string };

const find = (q: string) => {
  const s = q.toLowerCase().trim();
  const n = Number(s);
  if (n >= 1 && n <= PROJECTS.length) return n - 1;
  return PROJECTS.findIndex((p) => p.slug.includes(s) || p.name.toLowerCase().includes(s));
};

export function Explorer() {
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<'readme' | 'preview'>('readme');
  const [log, setLog] = useState<Line[]>([
    { t: '~/lazyxtech/projects > ls', c: 'cmd' },
    { t: PROJECTS.map((p, i) => `${i + 1}. ${p.slug}`).join('   '), c: 'dim' },
    { t: 'type "help" to see what you can do', c: 'dim' },
  ]);
  const [cmd, setCmd] = useState('');
  const out = useRef<HTMLDivElement>(null);
  const p = PROJECTS[sel];
  const host = projectHost(p.url);

  useEffect(() => { out.current?.scrollTo({ top: out.current.scrollHeight }); }, [log]);

  const run = (e: FormEvent) => {
    e.preventDefault();
    const raw = cmd.trim();
    if (!raw) return;
    const [c, ...rest] = raw.split(/\s+/);
    const arg = rest.join(' ');
    const add: Line[] = [{ t: `~/lazyxtech/projects > ${raw}`, c: 'cmd' }];
    switch (c.toLowerCase()) {
      case 'help':
        add.push({ t: 'ls · cat <name> · preview <name> · open <name> · quote · whatsapp · clear', c: 'dim' });
        break;
      case 'ls':
        add.push({ t: PROJECTS.map((x, i) => `${i + 1}. ${x.slug}`).join('   '), c: 'dim' });
        break;
      case 'cat': case 'preview': case 'cd': {
        const i = find(arg || p.slug);
        if (i < 0) add.push({ t: `not found: ${arg}`, c: 'dim' });
        else { setSel(i); setTab(c === 'preview' ? 'preview' : 'readme'); add.push({ t: `✓ ${PROJECTS[i].name}`, c: 'ok' }); }
        break;
      }
      case 'open': {
        const i = find(arg || p.slug);
        if (i < 0) add.push({ t: `not found: ${arg}`, c: 'dim' });
        else { setSel(i); add.push({ t: `→ ${PROJECTS[i].url}`, c: 'link', href: PROJECTS[i].url }); window.open(PROJECTS[i].url, '_blank', 'noopener'); }
        break;
      }
      case 'quote':
        add.push({ t: '→ jumping to the contact form', c: 'ok' });
        setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 300);
        break;
      case 'whatsapp':
        add.push({ t: `→ ${COMPANY.whatsapp}`, c: 'link', href: COMPANY.whatsapp });
        break;
      case 'clear':
        setLog([]); setCmd(''); return;
      default:
        add.push({ t: `command not found: ${c}. try "help"`, c: 'dim' });
    }
    setLog((l) => [...l, ...add].slice(-40));
    setCmd('');
  };

  const readme = [
    <span key="h" className="text-white/35"># <span className="font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">{p.name}</span></span>,
    <span key="t" className="text-white/50">&gt; {p.type} · {host}</span>,
    '',
    <span key="p" className="text-lime">## The problem</span>,
    <span key="pp" className="font-sans text-[15px] text-white/75">{p.problem}</span>,
    '',
    <span key="w" className="text-lime">## What it does</span>,
    ...p.features.map((f) => <span key={f} className="font-sans text-[15px] text-white/75"><span className="font-mono text-white/35">- </span>{f}</span>),
    '',
    <span key="s" className="text-lime">## Stack</span>,
    <span key="ss" className="flex flex-wrap gap-2">{p.tech.map((t) => <span key={t} className="rounded bg-white/10 px-2 text-[12px] text-white/80">{t}</span>)}</span>,
    '',
    <span key="l" className="text-lime">## Live</span>,
    <a key="ll" href={p.url} target="_blank" rel="noopener noreferrer" className="text-white underline decoration-lime underline-offset-4 hover:text-lime">[{host}]({p.url})</a>,
  ];

  return (
    <section id="projects" data-map="Work" data-tone="dark" aria-labelledby="projects-title" className="relative bg-[#1b1b19] text-white">
      <div className="mx-auto max-w-[1400px] px-5 pb-12 pt-20 md:px-8 sm:pt-28">
        <p className="font-mono text-[12px] uppercase tracking-wide text-white/60 sm:text-[13px]"><span className="text-lime">{'//'}</span> Our work</p>
        <Lines
          as="h2"
          id="projects-title"
          className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.4rem]"
          lines={['Open the repo.', <span key="b" className="text-white/40">Real products, in use.</span>]}
        />
      </div>

      {/* full-screen editor */}
      <div className="flex h-[100svh] min-h-[640px] flex-col border-y border-white/10 bg-[#141413] font-mono text-[13px]">
        <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2 text-[11px] uppercase">
          <div className="flex">
            {(['readme', 'preview'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn('flex items-center gap-1.5 px-2.5 py-1', tab === t ? 'bg-white text-[#141413]' : 'text-white/55 hover:text-white')}>
                {t === 'readme' ? <FileText size={12} /> : <Monitor size={12} />}{t}
              </button>
            ))}
          </div>
          <span className="hidden flex-1 text-center tracking-wide text-white/50 sm:block">These are our real projects.</span>
          <span className="ml-auto text-white/40 sm:ml-0">{p.slug}</span>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[240px_1fr]">
          <nav aria-label="Projects" className="flex gap-1 overflow-x-auto border-b border-white/10 p-2 text-[12px] md:block md:overflow-y-auto md:border-b-0 md:border-r md:p-2">
            <div className="hidden items-center gap-1.5 px-2 py-1 uppercase text-white/40 md:flex"><ChevronDown size={12} /><Folder size={12} /> projects</div>
            {PROJECTS.map((x, i) => (
              <div key={x.slug} className="shrink-0">
                <button onClick={() => setSel(i)} className={cn('flex w-full items-center gap-2 whitespace-nowrap px-3 py-1.5 text-left uppercase md:pl-6', i === sel ? 'bg-white/10 text-white' : 'text-white/55 hover:text-white')}>
                  <Folder size={12} className={i === sel ? 'text-lime' : ''} />{x.slug}
                </button>
                {i === sel && (
                  <div className="hidden md:block">
                    <button onClick={() => setTab('readme')} className={cn('flex w-full items-center gap-2 py-1 pl-11 text-left uppercase', tab === 'readme' ? 'text-lime' : 'text-white/45 hover:text-white')}><FileText size={11} />readme.md</button>
                    <button onClick={() => setTab('preview')} className={cn('flex w-full items-center gap-2 py-1 pl-11 text-left uppercase', tab === 'preview' ? 'text-lime' : 'text-white/45 hover:text-white')}><Monitor size={11} />preview.tsx</button>
                  </div>
                )}
              </div>
            ))}
            {['services', 'pricing', 'faq'].map((x) => (
              <a key={x} href={`#m-${x}`} className="hidden items-center gap-2 px-3 py-1.5 pl-6 uppercase text-white/30 hover:text-white md:flex"><Folder size={12} />{x}</a>
            ))}
          </nav>

          <div className="flex min-h-0 min-w-0 flex-col">
            <div className="relative min-h-0 flex-1 overflow-auto">
              {tab === 'readme' ? (
                <ol key={`r${sel}`} className="animate-[fadeIn_.4s_ease] py-4 leading-[1.95]">
                  {readme.map((l, i) => (
                    <li key={i} className="flex gap-5 pr-6">
                      <span className="w-10 shrink-0 select-none text-right text-white/20">{i + 1}</span>
                      <span className="min-w-0">{l}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div key={`p${sel}`} className="flex h-full animate-[fadeIn_.4s_ease] items-center justify-center p-4 sm:p-8">
                  <div className="w-full max-w-4xl overflow-hidden border border-white/10">
                    <div className="flex items-center gap-2 bg-white/5 px-3 py-2 text-[11px] text-white/50"><span className="h-2 w-2 rounded-full bg-lime" />{host}</div>
                    <div className="aspect-[16/10] bg-white"><ProjectMockup slug={p.slug} /></div>
                  </div>
                </div>
              )}
            </div>

            <div className="h-[34%] min-h-[150px] border-t border-white/10 bg-black/30 px-4 py-2 text-[12px]">
              <div className="mb-1 text-[10px] uppercase tracking-wide text-white/30">Terminal</div>
              <div ref={out} className="h-[calc(100%-3.2rem)] overflow-auto leading-[1.8]">
                {log.map((l, i) => (
                  <div key={i} className={cn(l.c === 'cmd' && 'text-white/80', l.c === 'ok' && 'text-lime', l.c === 'dim' && 'text-white/45', l.c === 'link' && 'text-lime')}>
                    {l.href ? <a href={l.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{l.t}</a> : l.t}
                  </div>
                ))}
              </div>
              <form onSubmit={run} className="flex items-center gap-2 text-white/80">
                <label htmlFor="lx-term" className="shrink-0 text-white/50">~/lazyxtech/projects &gt;</label>
                <input id="lx-term" value={cmd} onChange={(e) => setCmd(e.target.value)} autoComplete="off" spellCheck={false} placeholder="try: help, ls, open hrm, quote" className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/25" />
              </form>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-white/10 px-3 py-1.5 text-[10px] uppercase text-white/45">
          <span className="flex items-center gap-1"><GitBranch size={11} /> main</span>
          <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-lime" /> {PROJECTS.length} projects</span>
          <span className="ml-auto">6 months support on every launch</span>
        </div>
      </div>
    </section>
  );
}
