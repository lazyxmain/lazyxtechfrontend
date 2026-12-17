import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';
import { ProjectCard } from '@/components/project-card';
import { PROJECTS } from '@/lib/projects';

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionHeading
          tag="Our Work"
          titleId="projects-title"
          title="Things We Have Built. All Live."
          description="Real products that people use every day. Click any card to open the live site and try it yourself."
          className="max-w-4xl"
        />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 0.08} y={28} className="h-full">
              <div className="rv-clip h-full"><ProjectCard p={p} /></div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10">
          <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
            See all projects <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
