/**
 * Article tables (UI spec I): every <table> goes into a scrollable card,
 *   <figure class="table-figure"><div class="table-scroll"><table>…</table></div><figcaption>…</figcaption></figure>
 * A paragraph right after the table that starts with "Table N." becomes the caption, and a following
 * paragraph that starts with "Sources:" its sources line.
 */
const text = (n) => (n.type === 'text' ? n.value : Array.isArray(n.children) ? n.children.map(text).join('') : '');
const isEl = (n, tag) => n?.type === 'element' && n.tagName === tag;
const blank = (n) => n?.type === 'text' && !n.value.trim();

export default function rehypeTables() {
  const walk = (parent) => {
    if (!Array.isArray(parent.children)) return;
    for (let i = 0; i < parent.children.length; i++) {
      const node = parent.children[i];
      if (!isEl(node, 'table')) {
        if (node.type === 'element' && node.tagName !== 'figure') walk(node);
        continue;
      }
      // The paragraphs after the table, skipping whitespace.
      const next = (from) => {
        let j = from;
        while (blank(parent.children[j])) j++;
        return j;
      };
      const caption = [];
      let end = i + 1;
      let j = next(i + 1);
      if (isEl(parent.children[j], 'p') && /^\s*Table \d+[.:]/.test(text(parent.children[j]))) {
        caption.push({ ...parent.children[j], properties: { className: ['table-title'] } });
        end = j + 1;
        j = next(j + 1);
        if (isEl(parent.children[j], 'p') && /^\s*Sources?:/.test(text(parent.children[j]))) {
          caption.push({ ...parent.children[j], properties: { className: ['table-sources'] } });
          end = j + 1;
        }
      }
      const figure = {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['table-figure'] },
        children: [
          { type: 'element', tagName: 'div', properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: caption.length ? text(caption[0]).trim() : 'Table' }, children: [node] },
          ...(caption.length ? [{ type: 'element', tagName: 'figcaption', properties: {}, children: caption }] : []),
        ],
      };
      parent.children.splice(i, end - i, figure);
    }
  };
  return (tree) => walk(tree);
}
