// Tag filter shared by Articles and Blog (UI spec G, v2 simple).
// URL: ?tag=java,jvm. Old single ?tag=x links still work. Several tags = posts with ANY of them.

export const readTags = (q: URLSearchParams) => [
  ...new Set(
    q
      .getAll('tag')
      .flatMap((v) => v.split(','))
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  ),
];

export const writeTags = (q: URLSearchParams, tags: string[]) => {
  if (tags.length) q.set('tag', tags.join(','));
};

/** Query string with readable commas (?tag=java,jvm). */
export const queryString = (q: URLSearchParams) => {
  const s = q.toString().replace(/%2C/gi, ',');
  return s ? `?${s}` : '';
};

export const tagsOf = (el: HTMLElement) => (el.dataset.tags ?? '').split(' ').filter(Boolean);
export const matches = (itemTags: string[], tags: string[]) => !tags.length || tags.some((t) => itemTags.includes(t));

/**
 * Wires a TagFilter row. `onChange` gets the new list of tags; the page filters and calls
 * `update(tags, shown, noun)` so the chips and the "N articles tagged …" line follow.
 */
export function initTagFilter(root: HTMLElement, onChange: (tags: string[]) => void) {
  const chips = [...root.querySelectorAll<HTMLAnchorElement>('[data-tf-tag]')];
  const more = root.querySelector<HTMLButtonElement>('[data-tf-more]');
  const line = root.querySelector<HTMLElement>('[data-tf-line]');
  const text = root.querySelector<HTMLElement>('[data-tf-text]');
  const label = (t: string) => chips.find((c) => c.dataset.tfTag === t)?.dataset.tfLabel ?? t;
  const mobile = matchMedia('(max-width: 640px)');
  let tags: string[] = [];
  let expanded = false;

  // `notify`: tell the page the row changed height (only on the reader's own show/hide).
  const layout = (notify = false) => {
    const limit = mobile.matches ? 6 : 10;
    chips.forEach((c, i) => {
      c.parentElement!.hidden = !expanded && i >= limit && !tags.includes(c.dataset.tfTag!);
    });
    root.classList.toggle('expanded', expanded);
    const hidden = chips.filter((c) => c.parentElement!.hidden).length;
    if (more) {
      more.hidden = !expanded && hidden === 0;
      more.textContent = expanded ? 'Fewer tags' : `+ ${hidden} more ${hidden === 1 ? 'tag' : 'tags'}`;
      more.setAttribute('aria-expanded', String(expanded));
    }
    if (notify) root.dispatchEvent(new CustomEvent('tagfilter:layout', { bubbles: true }));
  };
  mobile.addEventListener('change', () => layout(true));
  more?.addEventListener('click', () => {
    expanded = !expanded;
    layout(true);
  });
  for (const c of chips) {
    c.addEventListener('click', (e) => {
      e.preventDefault();
      const t = c.dataset.tfTag!;
      onChange(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t]);
    });
  }
  root.querySelector('[data-tf-clear]')?.addEventListener('click', () => onChange([]));

  return {
    label,
    update(next: string[], shown: number, noun: [string, string]) {
      tags = next;
      for (const c of chips) c.setAttribute('aria-pressed', String(tags.includes(c.dataset.tfTag!)));
      if (line && text) {
        line.hidden = tags.length === 0;
        text.textContent = `${shown} ${shown === 1 ? noun[0] : noun[1]} tagged ${tags.map((t) => `#${label(t)}`).join(' or ')}`;
      }
      layout();
    },
  };
}
