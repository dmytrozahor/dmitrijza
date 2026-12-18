// Interactive charts (src/lib/rehype-charts.mjs): swap each chart's PNG for its SVG and show a
// tooltip for the bar or region under the pointer, finger or keyboard focus.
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
    for (const el of box.querySelectorAll<SVGElement>('[data-tip]')) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', el.dataset.tip ?? '');
    }
    box.addEventListener('pointermove', (e) => {
      const el = (e.target as Element).closest<SVGElement>('[data-tip]');
      if (el) show(el, e.clientX, e.clientY);
      else if (e.pointerType === 'mouse') hide();
    });
    box.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') hide();
    });
    box.addEventListener('pointerdown', (e) => {
      const el = (e.target as Element).closest<SVGElement>('[data-tip]');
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
