/** Plain text of a hast node. */
const toString = (node) =>
  node.type === 'text' ? node.value : Array.isArray(node.children) ? node.children.map(toString).join('') : '';

const PART = /^Part (\d+)\.\s*(.+)$/;
const WPM = 220; // same as readingTime() in posts.ts

/**
 * Multi-part articles (UI spec H). When an article has h2 headings "Part N. Title":
 *  - each part h2 gets id `part-N`, class `part`, the words "Part N." in a span the eyebrow replaces,
 *    an eyebrow "Part N of M" before it and "~X min · K sections" after it;
 *  - h3s inside a part get data-no="N.k" (numbered by CSS); other h2s and h3s are unnumbered;
 *  - each part ends with links to the previous and next part.
 * Articles without parts are left alone (they keep the plain 1, 1.1 numbering).
 */
export default function rehypeParts() {
  return (tree, file) => {
    const kids = tree.children;
    const h2s = kids
      .map((node, i) => ({ node, i }))
      .filter(({ node }) => node.type === 'element' && node.tagName === 'h2');
    const parts = h2s
      .map(({ node, i }) => ({ node, i, m: toString(node).trim().match(PART) }))
      .filter((p) => p.m);
    if (!parts.length) return;
    const total = parts.length;

    // Where each part ends: the next h2 (part or back matter) or the end of the article.
    const info = parts.map((p) => {
      const next = h2s.find((h) => h.i > p.i);
      const end = next ? next.i : kids.length;
      const body = kids.slice(p.i + 1, end);
      const words = body.map((n) => toString(n)).join(' ').split(/\s+/).filter(Boolean).length;
      const h3s = body.filter((n) => n.type === 'element' && n.tagName === 'h3');
      return { ...p, n: Number(p.m[1]), title: p.m[2], end, minutes: Math.max(1, Math.round(words / WPM)), h3s };
    });

    // Share the minutes with the page layout (render() returns them as remarkPluginFrontmatter),
    // so the contents rail and the "In this article" card say the same as each part's opener.
    const fm = (file.data.astro ??= {}).frontmatter ?? (file.data.astro.frontmatter = {});
    fm.partMinutes = Object.fromEntries(info.map((p) => [p.n, p.minutes]));

    const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
    const text = (value) => ({ type: 'text', value });

    // Insert from the back so earlier indexes stay valid.
    for (let k = info.length - 1; k >= 0; k--) {
      const p = info[k];
      const prev = info[k - 1];
      const next = info[k + 1];
      p.h3s.forEach((h, j) => {
        h.properties = { ...h.properties, dataNo: `${p.n}.${j + 1}` };
      });

      const links = [];
      if (prev) links.push(el('a', { href: `#part-${prev.n}`, className: ['part-prev'] }, [el('span', {}, [text(`← Part ${prev.n}`)]), text(prev.title)]));
      if (next) links.push(el('a', { href: `#part-${next.n}`, className: ['part-next'] }, [el('span', {}, [text(`Part ${next.n} →`)]), text(next.title)]));
      if (links.length) kids.splice(p.end, 0, el('nav', { className: ['part-nav'], ariaLabel: 'Parts', dataPagefindIgnore: '' }, links));

      const sections = p.h3s.length;
      kids.splice(
        p.i + 1,
        0,
        el('p', { className: ['part-meta'], dataPagefindIgnore: '' }, [text(`~${p.minutes} min${sections ? ` · ${sections} ${sections === 1 ? 'section' : 'sections'}` : ''}`)]),
      );

      // "Part 2." stays in the heading for screen readers and search; the eyebrow shows it.
      const h = p.node;
      h.properties = { ...h.properties, id: `part-${p.n}`, className: ['part'] };
      const first = h.children[0];
      if (first?.type === 'text') {
        const m = first.value.match(/^(Part \d+\.)\s*/);
        if (m) {
          first.value = first.value.slice(m[0].length);
          h.children.unshift(el('span', { className: ['visually-hidden'] }, [text(`${m[1]} `)]));
        }
      }
      kids.splice(p.i, 0, el('p', { className: ['part-eyebrow'], ariaHidden: 'true' }, [text(`Part ${p.n} of ${total}`)]));
    }
  };
}
