// Interactive charts (src/lib/rehype-charts.mjs, src/lib/remark-charts.mjs): swap each chart's PNG for its SVG and show a
// tooltip for the bar or region under the pointer, finger or keyboard focus.
// Small marks are hard to hit: a pointer this close (px) to a mark reads it.
const REACH = 24;

export function initCharts(root: ParentNode = document) {
  const tipEl = document.createElement('div');
  tipEl.className = 'ichart-tip';
  tipEl.setAttribute('role', 'status');
  tipEl.hidden = true;
  document.body.append(tipEl);

  let current: SVGElement | null = null;
  const show = (el: SVGElement, x: number, y: number) => {
    const chart = el.closest<HTMLElement>('.ichart');
    if (current && current !== el) current.classList.remove('on');
    current = el;
    el.classList.add('on');
    chart?.classList.add('hot');
    tipEl.textContent = el.dataset.tip ?? '';
    tipEl.hidden = false;
    const w = tipEl.offsetWidth;
    const h = tipEl.offsetHeight;
    tipEl.style.left = `${Math.min(Math.max(8, x - w / 2), innerWidth - w - 8)}px`;
    tipEl.style.top = `${y - h - 14 < 8 ? y + 18 : y - h - 14}px`;
  };
  const hide = () => {
    current?.classList.remove('on');
    current?.closest('.ichart')?.classList.remove('hot');
    current = null;
    tipEl.hidden = true;
  };

  for (const t of root.querySelectorAll<HTMLTemplateElement>('template.ichart-src')) {
    const box = document.createElement('div');
    box.className = 'ichart';
    box.append(t.content.cloneNode(true));
    // The PNG (and its dark twin) right before the template give way to the SVG.
    const imgs: HTMLElement[] = [];
    for (let el = t.previousElementSibling; el && el.tagName === 'IMG'; el = el.previousElementSibling) imgs.push(el as HTMLElement);
    if (!imgs.length) continue;
    imgs[imgs.length - 1].before(box);
    for (const i of imgs) i.hidden = true;
    // One tab stop per chart; the arrow keys, Home and End walk through its marks.
    for (const svg of box.querySelectorAll('svg')) {
      const marks = [...svg.querySelectorAll<SVGElement>('[data-tip]')];
      marks.forEach((el, i) => {
        el.setAttribute('tabindex', i ? '-1' : '0');
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', el.dataset.tip ?? '');
      });
      svg.addEventListener('keydown', (e) => {
        const i = marks.indexOf(e.target as SVGElement);
        const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: marks.length - 1 }[e.key];
        if (i < 0 || to === undefined) return;
        e.preventDefault();
        const next = marks[Math.min(Math.max(to, 0), marks.length - 1)];
        marks[i].setAttribute('tabindex', '-1');
        next.setAttribute('tabindex', '0');
        next.focus({ preventScroll: true });
      });
    }
    // The mark under the pointer, or else the nearest small one within reach.
    const markAt = (e: PointerEvent) => {
      const hit = (e.target as Element).closest<SVGElement>('[data-tip]');
      if (hit) return hit;
      let best: SVGElement | null = null;
      let dist = REACH;
      for (const el of box.querySelectorAll<SVGElement>('[data-tip]')) {
        const r = el.getBoundingClientRect();
        if (!r.width || r.width > REACH || r.height > REACH) continue;
        const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
        if (d < dist) [best, dist] = [el, d];
      }
      return best;
    };
    box.addEventListener('pointermove', (e) => {
      const el = markAt(e);
      if (el) show(el, e.clientX, e.clientY);
      else if (e.pointerType === 'mouse') hide();
    });
    box.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') hide();
    });
    box.addEventListener('pointerdown', (e) => {
      const el = markAt(e);
      if (el) show(el, e.clientX, e.clientY);
      else hide();
    });
    box.addEventListener('focusin', (e) => {
      const el = (e.target as Element).closest<SVGElement>('[data-tip]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      show(el, r.left + r.width / 2, r.top);
    });
    box.addEventListener('focusout', hide);
  }
  addEventListener('scroll', () => current && hide(), { passive: true });
  document.addEventListener('pointerdown', (e) => {
    if (current && !(e.target as Element).closest('.ichart')) hide();
  });
}
