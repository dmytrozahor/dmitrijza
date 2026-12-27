// Charts in the page (src/charts/, content/charts/). The page ships each chart already drawn; this
// script adds the tooltip, the sliders and a redraw for narrow screens. Observable Plot itself is only
// downloaded when a chart has to be redrawn: it has sliders or a crosshair, or the screen is a phone's.
import type { ChartDef, Slider, Values } from '../charts/define';
import { initDiagram } from './diagram';

const NEAR = 24; // px: a pointer this close to a small point counts as on it

function initTooltip() {
  const tipEl = document.createElement('div');
  tipEl.className = 'chart-tip';
  tipEl.hidden = true;
  document.body.append(tipEl);

  let current: SVGElement | null = null;
  const show = (el: SVGElement, x: number, y: number) => {
    if (current && current !== el) current.classList.remove('on');
    current = el;
    el.classList.add('on');
    el.closest('.chart-fig')?.classList.add('hot');
    tipEl.textContent = el.dataset.tip ?? '';
    tipEl.hidden = false;
    const w = tipEl.offsetWidth;
    const h = tipEl.offsetHeight;
    tipEl.style.left = `${Math.min(Math.max(8, x - w / 2), innerWidth - w - 8)}px`;
    tipEl.style.top = `${y - h - 14 < 8 ? y + 18 : y - h - 14}px`;
  };
  const hide = () => {
    current?.classList.remove('on');
    current = null;
    for (const f of document.querySelectorAll('.chart-fig.hot')) f.classList.remove('hot');
    tipEl.hidden = true;
  };

  const plotOf = (e: Event) => (e.target as Element).closest<HTMLElement>('.chart-plot');
  // The mark under the pointer, or the nearest small one.
  const hit = (e: PointerEvent, plot: HTMLElement) => {
    const direct = (e.target as Element).closest<SVGElement>('[data-tip]');
    if (direct) return direct;
    let best: SVGElement | null = null;
    let dist = NEAR;
    for (const el of plot.querySelectorAll<SVGElement>('circle[data-tip]')) {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
      if (d < dist) [best, dist] = [el, d];
    }
    return best;
  };
  const point = (e: PointerEvent) => {
    const plot = plotOf(e);
    const el = plot && hit(e, plot);
    if (el) show(el, e.clientX, e.clientY);
    else if (current && (e.pointerType === 'mouse' || e.type === 'pointerdown')) hide();
  };
  document.addEventListener('pointermove', point);
  document.addEventListener('pointerdown', point);

  const center = (el: SVGElement) => {
    const r = el.getBoundingClientRect();
    show(el, r.left + r.width / 2, r.top);
  };
  document.addEventListener('focusin', (e) => {
    const el = (e.target as Element).closest<SVGElement>('.chart-plot [data-tip]');
    if (el?.matches(':focus-visible')) center(el);
  });
  document.addEventListener('focusout', (e) => (e.target as Element).closest('.chart-plot') && hide());
  // One Tab stop per chart; the arrow keys walk through its values.
  document.addEventListener('keydown', (e) => {
    const el = (e.target as Element).closest<SVGElement>('.chart-plot [data-tip]');
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!el || (!step && e.key !== 'Escape')) return;
    e.preventDefault();
    if (!step) return hide();
    const all = [...plotOf(e)!.querySelectorAll<SVGElement>('[data-tip]')];
    const next = all[(all.indexOf(el) + step + all.length) % all.length];
    el.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
    center(next);
  });
  addEventListener('scroll', () => current && hide(), { passive: true });
  return hide;
}

/** Make a freshly drawn chart reachable by keyboard and screen readers. */
function label(plot: HTMLElement) {
  plot.querySelectorAll<SVGElement>('[data-tip]').forEach((el, i) => {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', el.dataset.tip ?? '');
    el.setAttribute('tabindex', i ? '-1' : '0');
  });
}

async function makeLive(fig: HTMLElement, hideTip: () => void) {
  const [Plot, { draw, initialValues, fromSlider, toSlider, showValue }, { loadChart }] = await Promise.all([
    import('@observablehq/plot'),
    import('../charts/draw'),
    import('../charts/registry'),
  ]);
  const def = (await loadChart(fig.dataset.chart!)) as ChartDef;
  const lang = fig.dataset.chartLang ?? 'en';
  const plot = fig.querySelector<HTMLElement>('.chart-plot')!;
  const box = fig.querySelector<HTMLElement>('.chart-controls');
  const readout = fig.querySelector<HTMLElement>('.chart-readout');
  let v: Values = initialValues(def);
  let width = 0;

  const redraw = () => {
    if (!width) return;
    hideTip();
    const panels = draw(Plot, def, { width, v, lang });
    plot.replaceChildren(
      ...panels.map((p) => {
        const div = document.createElement('div');
        div.className = 'chart-panel';
        div.style.flex = `0 0 ${p.width}px`;
        if (p.title) {
          const t = document.createElement('p');
          t.className = 'chart-panel-title';
          t.textContent = p.title;
          div.append(t);
        }
        div.append(p.svg);
        if (def.pick && p.invertX) {
          div.classList.add('pick');
          div.addEventListener('click', (e) => {
            const r = p.svg.getBoundingClientRect();
            const x = p.invertX!(((e.clientX - r.left) / r.width) * p.width);
            const ctl = def.controls![def.pick!] as Slider;
            if (x === undefined || !Number.isFinite(x)) return;
            set({ [def.pick!]: Math.min(ctl.max, Math.max(ctl.min, x)) });
          });
        }
        return div;
      }),
    );
    label(plot);
    if (readout && def.readout) {
      readout.replaceChildren(
        ...def.readout(v, lang).map((l) => {
          const s = document.createElement('span');
          s.textContent = l.text;
          if (l.color) s.style.color = l.color;
          return s;
        }),
      );
    }
  };

  const inputs = [...(box?.querySelectorAll<HTMLInputElement>('input') ?? [])];
  const set = (next: Values) => {
    v = { ...v, ...next };
    for (const input of inputs) {
      const ctl = def.controls![input.dataset.key!];
      const x = v[input.dataset.key!];
      if ('options' in ctl) {
        input.checked = Number(input.value) === x;
        continue;
      }
      if (input !== document.activeElement || input.dataset.key! in next) input.value = String(toSlider(ctl, x));
      const text = showValue(ctl, x);
      input.previousElementSibling!.textContent = text;
      input.setAttribute('aria-valuetext', text);
    }
    redraw();
  };
  for (const input of inputs) {
    const key = input.dataset.key!;
    const ctl = def.controls![key];
    input.addEventListener('input', () => set({ [key]: 'options' in ctl ? Number(input.value) : fromSlider(ctl, Number(input.value)) }));
  }
  box?.querySelector('.chart-reset')?.addEventListener('click', () => set(initialValues(def)));
  if (box) {
    box.hidden = false;
    set({});
  }

  new ResizeObserver(() => {
    const w = Math.floor(plot.clientWidth);
    // Enlarged charts scale up as they are, except on a phone, where they get the wide drawing.
    if (!w || w === width || (fig.classList.contains('zoomed') && innerWidth > 600)) return;
    width = w;
    redraw();
  }).observe(plot);
}

export function initCharts(root: ParentNode = document) {
  const figs = [...root.querySelectorAll<HTMLElement>('.chart-fig')];
  if (!figs.length) return;
  const hideTip = initTooltip();
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        makeLive(target as HTMLElement, hideTip).catch((e) => console.error('Chart stays static:', e));
      }
    },
    { rootMargin: '600px 0px' },
  );
  for (const fig of figs) {
    if ('diagram' in fig.dataset) {
      initDiagram(fig);
      continue;
    }
    label(fig.querySelector('.chart-plot')!);
    if ('live' in fig.dataset || matchMedia('(max-width: 600px)').matches) near.observe(fig);
  }
}
