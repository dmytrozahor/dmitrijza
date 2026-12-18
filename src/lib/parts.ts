// Outline of a multi-part article (UI spec H): h2 headings "Part N. Title" are parts, their h3s
// are its sections (numbered N.1, N.2 …); other h2s are front matter (before the first part) or
// back matter (after it). src/lib/rehype-parts.mjs marks up the article body to match.
import { readingTime } from './posts';

type Heading = { depth: number; slug: string; text: string };
export type Part = { n: number; title: string; slug: string; minutes: number; sections: { no: string; slug: string; text: string }[] };
export type Outline = { parts: Part[]; front: Heading[]; back: Heading[]; minutes: number };

const PART = /^Part (\d+)\.\s*(.+)$/;

/** `partMinutes`: minutes per part as counted by rehype-parts.mjs (from render()'s remarkPluginFrontmatter). */
export function outline(headings: Heading[], body = '', partMinutes: Record<string, number> = {}): Outline | undefined {
  const parts: Part[] = [];
  const front: Heading[] = [];
  const back: Heading[] = [];
  let cur: Part | undefined;
  for (const h of headings) {
    if (h.depth === 2) {
      const m = h.text.trim().match(PART);
      if (m) {
        cur = { n: Number(m[1]), title: m[2], slug: h.slug, minutes: partMinutes[m[1]] ?? 1, sections: [] };
        parts.push(cur);
      } else {
        cur = undefined;
        (parts.length ? back : front).push(h);
      }
    } else if (h.depth === 3 && cur) {
      cur.sections.push({ no: `${cur.n}.${cur.sections.length + 1}`, slug: h.slug, text: h.text });
    }
  }
  return parts.length ? { parts, front, back, minutes: readingTime(body) } : undefined;
}

export const pad = (n: number) => String(n).padStart(2, '0');
