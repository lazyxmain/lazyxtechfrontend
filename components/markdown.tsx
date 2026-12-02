import Link from 'next/link';
import type { ReactNode } from 'react';

/** Small, safe Markdown renderer (no HTML injection) for blog posts. */

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[2]) out.push(<strong key={key} className="font-semibold text-foreground">{m[2]}</strong>);
    else if (m[4]) out.push(<em key={key}>{m[4]}</em>);
    else if (m[6]) out.push(<code key={key} className="rounded bg-foreground/[0.06] px-1.5 py-0.5 text-[0.9em]">{m[6]}</code>);
    else if (m[8]) {
      const href = m[9];
      const internal = href.startsWith('/');
      const safe = internal || /^https?:\/\//.test(href);
      out.push(
        !safe ? m[8] : internal ? (
          <Link key={key} href={href} className="font-medium text-foreground underline underline-offset-4">{m[8]}</Link>
        ) : (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline underline-offset-4">{m[8]}</a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function headingId(text: string) {
  return text.replace(/[*`\[\]()]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** H2 headings of a Markdown post, for the table of contents. */
export function headings(source: string) {
  return String(source || '')
    .split('\n')
    .map((l) => l.trim().match(/^##\s+(.+)$/))
    .filter((m): m is RegExpMatchArray => Boolean(m))
    .map((m) => ({ id: headingId(m[1]), text: m[1].replace(/[*`]/g, '') }));
}

export function Markdown({ source }: { source: string }) {
  const lines = String(source || '').replace(/\r/g, '').split('\n');
  const out: ReactNode[] = [];
  let list: string[] = [];
  let mode: 'ul' | 'ol' | '' = '';
  const flush = () => {
    if (!list.length) return;
    const items = list.map((x, i) => <li key={i}>{inline(x, `li${out.length}-${i}`)}</li>);
    out.push(
      mode === 'ol' ? (
        <ol key={`l${out.length}`} className="my-5 list-decimal space-y-2 pl-6 text-foreground/80">{items}</ol>
      ) : (
        <ul key={`l${out.length}`} className="my-5 list-disc space-y-2 pl-6 text-foreground/80">{items}</ul>
      ),
    );
    list = [];
    mode = '';
  };
  lines.forEach((rawLine, i) => {
    const line = rawLine.trim();
    if (!line) return flush();
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      flush();
      const level = Math.max(2, h[1].length); // the page already has the only H1
      const cls =
        level === 2
          ? 'mt-12 mb-4 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'
          : 'mt-8 mb-3 text-xl font-semibold text-foreground';
      const Tag = (level === 2 ? 'h2' : 'h3') as 'h2' | 'h3';
      out.push(<Tag key={i} id={level === 2 ? headingId(h[2]) : undefined} className={`${cls} scroll-mt-28`}>{inline(h[2], `h${i}`)}</Tag>);
      return;
    }
    const img = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (img) {
      flush();
      // eslint-disable-next-line @next/next/no-img-element
      out.push(<img key={i} src={img[2]} alt={img[1]} loading="lazy" className="my-8 w-full rounded-2xl border border-border" />);
      return;
    }
    const ul = line.match(/^[-*]\s+(.+)$/);
    if (ul) {
      if (mode !== 'ul') { flush(); mode = 'ul'; }
      list.push(ul[1]);
      return;
    }
    const ol = line.match(/^\d+[.)]\s+(.+)$/);
    if (ol) {
      if (mode !== 'ol') { flush(); mode = 'ol'; }
      list.push(ol[1]);
      return;
    }
    flush();
    if (line.startsWith('> ')) {
      out.push(<blockquote key={i} className="my-8 rounded-r-2xl border-l-4 border-lime bg-lime/10 py-4 pl-6 pr-4 text-lg leading-8 text-foreground">{inline(line.slice(2), `q${i}`)}</blockquote>);
    } else if (/^-{3,}$/.test(line)) {
      out.push(<hr key={i} className="my-10 border-border" />);
    } else {
      out.push(<p key={i} className="my-5 text-[17px] leading-[1.85] text-foreground/80">{inline(line, `p${i}`)}</p>);
    }
  });
  flush();
  return <>{out}</>;
}
