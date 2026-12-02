'use client';
import { useState } from 'react';
import { Link2, Linkedin, MessageCircle, Twitter, Check } from 'lucide-react';

export function Share({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const t = encodeURIComponent(title);
  const u = encodeURIComponent(url);
  const btn = 'flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface transition-colors hover:border-foreground/30 hover:bg-lime hover:text-lime-fg';
  return (
    <div className="flex items-center gap-2">
      <a className={btn} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><MessageCircle size={17} /></a>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><Linkedin size={17} /></a>
      <a className={btn} href={`https://twitter.com/intent/tweet?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X"><Twitter size={17} /></a>
      <button
        type="button"
        className={btn}
        aria-label="Copy link"
        onClick={() => { navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {}); }}
      >
        {copied ? <Check size={17} /> : <Link2 size={17} />}
      </button>
    </div>
  );
}
