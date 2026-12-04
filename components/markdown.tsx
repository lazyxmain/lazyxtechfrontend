import Link from 'next/link';
import type { ReactNode } from 'react';

/** Small, safe Markdown renderer (no HTML injection) for blog posts. */

/* Articles edited in the dashboard (CKEditor) may contain Markdown escapes like \* and
   HTML entities like &amp; or &#x63;. Escaped characters are hidden from the inline parser
   (moved to the private-use range) and restored as plain text. */
const ESC = /\\([\\`*_{}\[\]()#+\-.!|~<>])/g;
const hideEscapes = (s: string) => s.replace(ESC, (_, c: string) => String.fromCharCode(0xe000 + c.charCodeAt(0)));
const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c' };
function txt(s: string) {
  return s
    .replace(/[\ue000-\ue0ff]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xe000))
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
      }
      return NAMED[e.toLowerCase()] ?? m;
    })
    .replace(/<br\s*\/?>/gi, ' ');
}

function inline(raw: string, keyBase: string): ReactNode[] {
  const text = hideEscapes(raw);
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|__([^_]+)__)|(\*([^*\s][^*]*)\*|(?<![A-Za-z0-9])_([^_\s][^_]*)_(?![A-Za-z0-9]))|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\))|(~~([^~]+)~~)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(txt(text.slice(last, m.index)));
    const key = `${keyBase}-${i++}`;
    if (m[1]) out.push(<strong key={key} className="font-semibold text-foreground">{inline(m[2] ?? m[3], key)}</strong>);
    else if (m[4]) out.push(<em key={key}>{inline(m[5] ?? m[6], key)}</em>);
    else if (m[7]) out.push(<code key={key} className="rounded bg-foreground/[0.06] px-1.5 py-0.5 text-[0.9em]">{txt(m[8])}</code>);
    else if (m[12]) out.push(<del key={key}>{inline(m[13], key)}</del>);
    else if (m[9]) {
      const label = m[10];
      const href = txt(m[11]);
      const internal = href.startsWith('/');
      const safe = internal || /^https?:\/\//.test(href);
      out.push(
        !safe ? txt(label) : internal ? (
          <Link key={key} href={href} className="font-medium text-foreground underline underline-offset-4">{inline(label, key)}</Link>
        ) : (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline underline-offset-4">{inline(label, key)}</a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(txt(text.slice(last)));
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
    .map((m) => ({ id: headingId(m[1]), text: txt(hideEscapes(m[1])).replace(/[*`]|~~|__/g, '') }));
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
  const cells = (row: string) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) { flush(); continue; }
    // GFM table: | a | b | followed by | --- | --- |
    if (line.startsWith('|') && /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test((lines[i + 1] || '').trim())) {
      flush();
      const head = cells(line);
      const body: string[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim().startsWith('|')) body.push(cells(lines[j++]));
      out.push(
        <div key={i} className="my-8 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full border-collapse text-left text-[15px]">
            <thead className="bg-foreground/[0.04]"><tr>{head.map((c, k) => <th key={k} className="px-4 py-3 font-semibold text-foreground">{inline(c, `th${i}-${k}`)}</th>)}</tr></thead>
            <tbody>{body.map((r, x) => <tr key={x} className="border-t border-border">{head.map((_, k) => <td key={k} className="px-4 py-3 align-top text-foreground/80">{inline(r[k] || '', `td${i}-${x}-${k}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      i = j - 1;
      continue;
    }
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
      continue;
    }
    const img = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)$/);
    if (img && /^(https?:\/\/|\/)/.test(img[2])) {
      flush();
      // eslint-disable-next-line @next/next/no-img-element
      out.push(<img key={i} src={img[2]} alt={txt(hideEscapes(img[1]))} loading="lazy" className="my-8 w-full rounded-2xl border border-border" />);
      continue;
    }
    const ul = line.match(/^[-*+]\s+(.+)$/);
    if (ul) {
      if (mode !== 'ul') { flush(); mode = 'ul'; }
      list.push(ul[1]);
      continue;
    }
    const ol = line.match(/^\d+[.)]\s+(.+)$/);
    if (ol) {
      if (mode !== 'ol') { flush(); mode = 'ol'; }
      list.push(ol[1]);
      continue;
    }
    flush();
    if (line.startsWith('> ')) {
      out.push(<blockquote key={i} className="my-8 rounded-r-2xl border-l-4 border-lime bg-lime/10 py-4 pl-6 pr-4 text-lg leading-8 text-foreground">{inline(line.slice(2), `q${i}`)}</blockquote>);
    } else if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      out.push(<hr key={i} className="my-10 border-border" />);
    } else {
      out.push(<p key={i} className="my-5 text-[17px] leading-[1.85] text-foreground/80">{inline(line, `p${i}`)}</p>);
    }
  }
  flush();
  return <>{out}</>;
}
