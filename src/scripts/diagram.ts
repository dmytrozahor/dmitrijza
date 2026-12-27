// Diagrams (src/charts/diagram.ts): pick a box to light up what feeds it and what it feeds, and to read
// what it does. Hovering previews, a click or tap keeps it, the arrow keys walk from box to box.
export function initDiagram(fig: HTMLElement) {
  const items = [...fig.querySelectorAll<SVGElement>('[data-node]')];
  const edges = [...fig.querySelectorAll<SVGElement>('.dg-edge')];
  const infos = [...fig.querySelectorAll<HTMLElement>('.dg-info > *')];
  const plot = fig.querySelector<HTMLElement>('.chart-plot')!;
  const ids = [...new Set(items.map((el) => el.dataset.node!))];
  let kept: string | undefined;

  const show = (id?: string) => {
    const lit = new Set(items.find((el) => el.dataset.node === id)?.dataset.lit?.split(' '));
    fig.classList.toggle('picked', !!id);
    for (const el of items) {
      el.classList.toggle('lit', lit.has(el.dataset.node!));
      el.classList.toggle('sel', el.dataset.node === id);
      el.setAttribute('aria-pressed', String(el.dataset.node === kept));
    }
    const on = (ends?: string) => ends!.split(' ').some((n) => lit.has(n));
    for (const el of edges) el.classList.toggle('lit', on(el.dataset.from) && on(el.dataset.to));
    for (const el of infos) el.classList.toggle('show', el.dataset.info === (id ?? ''));
  };
  const keep = (id?: string) => {
    kept = id;
    show(id);
  };
  const nodeAt = (e: Event) => (e.target as Element).closest<SVGElement>('[data-node]')?.dataset.node;
  // One Tab stop per diagram.
  const stop = (id: string) => {
    for (const el of items) el.tabIndex = el.dataset.node === id ? 0 : -1;
  };
  stop(ids[0]);

  plot.addEventListener('pointerover', (e) => e.pointerType === 'mouse' && show(nodeAt(e) ?? kept));
  plot.addEventListener('pointerleave', () => show(kept));
  plot.addEventListener('click', (e) => {
    const id = nodeAt(e);
    if (!id && !kept) return; // empty space: enlarge (zoom.ts)
    e.stopPropagation();
    keep(id === kept ? undefined : id);
    if (id) stop(id);
  });
  plot.addEventListener('focusin', (e) => (e.target as Element).matches(':focus-visible') && show(nodeAt(e)));
  plot.addEventListener('focusout', () => show(kept));
  plot.addEventListener('keydown', (e) => {
    const id = nodeAt(e);
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!id) return;
    if (step) {
      const next = ids[(ids.indexOf(id) + step + ids.length) % ids.length];
      stop(next);
      // The other layout is hidden; focus the one on screen.
      items.find((el) => el.dataset.node === next && el.getClientRects().length)?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') keep(id === kept ? undefined : id);
    else if (e.key === 'Escape' && kept) keep();
    else return;
    e.preventDefault();
  });
}
