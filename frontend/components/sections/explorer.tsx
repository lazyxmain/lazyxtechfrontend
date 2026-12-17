'use client';

/**
 * Our projects shown as a code editor: a file tree on the left, a README for each project,
 * a live UI preview tab and a small terminal that "opens" the live site.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, FileText, Folder, Monitor, TerminalSquare } from 'lucide-react';
import { PROJECTS, projectHost } from '@/lib/projects';
import { ProjectMockup } from '@/components/project-mockup';
import { Lines } from '@/components/fx/lines';
import { Reveal } from '@/components/reveal';
import { useInViewOnce } from '@/components/use-in-view';
import { cn } from '@/lib/utils';

export function Explorer() {
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<'readme' | 'preview'>('readme');
  const [term, setTerm] = useState(true);
  const [auto, setAuto] = useState(true);
  const [typed, setTyped] = useState(0);
  const [ref, inView] = useInViewOnce<HTMLDivElement>();
  const p = PROJECTS[sel];
  const host = projectHost(p.url);
  const lines = [`$ lazyx open ${p.slug}`, `  resolving ${host} ...`, `  ✓ opening in a new tab`, `  → ${p.url}`];
  const total = lines.join('\n').length;
  const timer = useRef<ReturnType<typeof setInterval>>();

  // auto-advance through projects until someone clicks
  useEffect(() => {
    if (!inView || !auto) return;
    const t = setInterval(() => setSel((s) => (s + 1) % PROJECTS.length), 7000);
    return () => clearInterval(t);
  }, [inView, auto]);

  // type the terminal lines out
  useEffect(() => {
    if (!inView) return;
    setTyped(0);
    clearInterval(timer.current);
    timer.current = setInterval(() => setTyped((n) => (n >= total ? n : n + 2)), 18);
    return () => clearInterval(timer.current);
  }, [sel, inView, total]);

  const pick = (i: number) => { setAuto(false); setSel(i); };
  const shown = lines.join('\n').slice(0, typed);

  return (
    <section id="projects" data-map="Work" data-tone="dark" aria-labelledby="projects-title" className="relative overflow-hidden bg-[#1b1b19] py-20 text-white sm:py-28 md:py-32">
      <div className="halftone pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-wide text-white/60 sm:text-[13px]"><span className="text-lime">{'//'}</span> Our work</p>
            <Lines
              as="h2"
              id="projects-title"
              className="mt-5 font-display text-[2.2rem] font-medium leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-[4.4rem]"
              lines={['Open the repo.', <span key="b" className="text-white/40">Real products, in use.</span>]}
            />
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-md text-base leading-relaxed text-white/60 sm:text-lg">
              Software for schools, HR teams, hotels and a US medical firm. Pick a project to read what it
              does, see a preview, or open the live site.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-14" y={40}>
          <div ref={ref} className="overflow-hidden rounded-[12px] border border-white/15 bg-[#121211] font-mono text-[13px] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]">
            {/* title bar */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true"><i className="h-2.5 w-2.5 rounded-full bg-white/20" /><i className="h-2.5 w-2.5 rounded-full bg-white/20" /><i className="h-2.5 w-2.5 rounded-full bg-lime/80" /></span>
              <span className="min-w-0 flex-1 truncate text-[12px] text-white/50">lazyxtech / projects / <span className="text-white">{p.slug}</span></span>
              <div className="flex rounded-md bg-white/5 p-0.5 text-[11px] uppercase">
                {(['readme', 'preview'] as const).map((t) => (
                  <button key={t} onClick={() => setTab(t)} className={cn('flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors', tab === t ? 'bg-white text-[#121211]' : 'text-white/60 hover:text-white')}>
                    {t === 'readme' ? <FileText size={12} /> : <Monitor size={12} />}{t === 'readme' ? 'README' : 'Preview'}
                  </button>
                ))}
              </div>
              <button onClick={() => setTerm((v) => !v)} aria-pressed={term} aria-label="Toggle terminal" className={cn('hidden rounded-md p-1.5 sm:block', term ? 'bg-lime/20 text-lime' : 'text-white/50 hover:text-white')}>
                <TerminalSquare size={15} />
              </button>
            </div>

            <div className="grid md:grid-cols-[250px_1fr]">
              {/* file tree */}
              <nav aria-label="Projects" className="flex gap-1 overflow-x-auto border-b border-white/10 p-2 md:block md:border-b-0 md:border-r md:p-3">
                <div className="hidden items-center gap-1.5 px-2 py-1.5 text-[12px] text-white/40 md:flex"><ChevronDown size={13} /><Folder size={13} /> projects</div>
                {PROJECTS.map((x, i) => (
                  <div key={x.slug}>
                    <button
                      onClick={() => pick(i)}
                      className={cn('flex w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-left text-[12px] transition-colors md:pl-6', i === sel ? 'bg-white/10 text-white' : 'text-white/55 hover:bg-white/5 hover:text-white')}
                    >
                      <Folder size={13} className={i === sel ? 'text-lime' : ''} />{x.slug}
                      {i === sel && auto && <span className="ml-auto hidden h-1 w-8 overflow-hidden rounded bg-white/10 md:block"><span key={sel} className="block h-full bg-lime" style={{ animation: 'grow 7s linear both' }} /></span>}
                    </button>
                    {i === sel && (
                      <div className="hidden pb-1 md:block">
                        <button onClick={() => setTab('readme')} className={cn('flex w-full items-center gap-2 rounded px-3 py-1 pl-11 text-left text-[12px]', tab === 'readme' ? 'text-lime' : 'text-white/45 hover:text-white')}><FileText size={12} />README.md</button>
                        <button onClick={() => setTab('preview')} className={cn('flex w-full items-center gap-2 rounded px-3 py-1 pl-11 text-left text-[12px]', tab === 'preview' ? 'text-lime' : 'text-white/45 hover:text-white')}><Monitor size={12} />preview.tsx</button>
                      </div>
                    )}
                  </div>
                ))}
                <div className="mt-4 hidden border-t border-white/10 px-2 pt-3 text-[11px] uppercase leading-relaxed text-white/35 md:block">
                  {PROJECTS.length} projects · click to open
                </div>
              </nav>

              {/* editor pane */}
              <div className="relative min-h-[420px] min-w-0">
                {tab === 'readme' ? (
                  <div key={`r${sel}`} className="flex animate-[fadeIn_.5s_ease] gap-4 p-5 sm:p-7">
                    <div className="hidden select-none text-right text-[12px] leading-[1.9] text-white/20 sm:block" aria-hidden="true">
                      {Array.from({ length: 16 }, (_, i) => <div key={i}>{i + 1}</div>)}
                    </div>
                    <div className="min-w-0 flex-1 leading-[1.9]">
                      <p className="text-white/35"># <span className="font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">{p.name}</span></p>
                      <p className="text-white/50">&gt; {p.type}</p>
                      <p className="mt-4 text-lime">## The problem</p>
                      <p className="max-w-2xl font-sans text-[15px] leading-relaxed text-white/75">{p.problem}</p>
                      <p className="mt-4 text-lime">## What it does</p>
                      <ul>
                        {p.features.map((f) => <li key={f} className="font-sans text-[15px] text-white/75"><span className="font-mono text-white/35">- </span>{f}</li>)}
                      </ul>
                      <p className="mt-4 text-lime">## Stack</p>
                      <p className="flex flex-wrap gap-2 pt-1">{p.tech.map((t) => <span key={t} className="rounded bg-white/10 px-2 py-0.5 text-[12px] text-white/80">{t}</span>)}</p>
                      <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-md bg-lime px-3.5 py-2 text-[12px] font-medium uppercase text-[#06231d] hover:bg-white">
                        Open {host} <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div key={`p${sel}`} className="animate-[fadeIn_.5s_ease] p-4 sm:p-7">
                    <div className="overflow-hidden rounded-[8px] border border-white/10">
                      <div className="flex items-center gap-2 bg-white/5 px-3 py-2 text-[11px] text-white/50"><span className="h-2 w-2 rounded-full bg-lime" />{host}</div>
                      <div className="aspect-[16/10] bg-white"><ProjectMockup slug={p.slug} /></div>
                    </div>
                  </div>
                )}

                {term && (
                  <div className="border-t border-white/10 bg-black/40 px-5 py-4 text-[12px] leading-[1.8] text-white/70 sm:px-7">
                    <div className="mb-1 text-[10px] uppercase tracking-wide text-white/30">terminal</div>
                    <pre className="caret whitespace-pre-wrap font-mono">{shown}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-8 flex justify-end" delay={0.1}>
          <Link href="/projects" className="inline-flex items-center gap-2 font-mono text-[13px] uppercase text-white/70 hover:text-white">
            All projects + what clients say <ArrowUpRight size={15} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
