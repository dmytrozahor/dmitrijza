// Click to enlarge: an article image opens full size in a modal dialog; an interactive chart opens
// with its expand button or a click on its empty space (a tap on a point still reads its value). The chart moves into the
// dialog and back, so its tooltips keep working. A click on a chart's empty space enlarges it as well. Esc, the close button or a click outside closes it.
export function initZoom(root: ParentNode = document) {
  const dialog = document.createElement('dialog');
  dialog.className = 'zoom-dialog';
  dialog.setAttribute('aria-label', 'Enlarged figure');
  const stage = document.createElement('div');
  stage.className = 'zoom-stage';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'zoom-close';
  close.setAttribute('aria-label', 'Close');
  close.textContent = '×';
  dialog.append(close, stage);
  document.body.append(dialog);

  let restore: (() => void) | null = null;
  const tip = () => document.querySelector<HTMLElement>('.chart-tip');

  const finish = () => {
    const t = tip();
    if (t) {
      t.hidden = true;
      document.body.append(t);
    }
    restore?.();
    restore = null;
    stage.replaceChildren();
  };
  const open = (content: HTMLElement, back?: () => void) => {
    finish();
    stage.replaceChildren(content);
    restore = back ?? null;
    dialog.showModal();
    // The modal sits in the top layer; the chart tooltip has to live inside it to show above it.
    const t = tip();
    if (t) dialog.append(t);
  };
  // The close event comes a moment after close(); if something was opened again meanwhile, keep it.
  dialog.addEventListener('close', () => {
    if (!dialog.open) finish();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    const target = e.target as Element;
    if (target === dialog || target === stage || target.classList.contains('zoom-img')) dialog.close();
  });

  for (const img of root.querySelectorAll<HTMLImageElement>('.prose img')) {
    if (img.closest('a') || img.hidden) continue;
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Enlarge: ${img.alt}`);
    const show = () => {
      const big = new Image();
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      big.className = 'zoom-img';
      // On a phone a wide picture already fills the screen: show it larger and let the reader pan.
      const wide = Math.min(img.naturalWidth / 1.5, (innerHeight * 0.8 * img.naturalWidth) / img.naturalHeight);
      if (innerWidth <= 600 && wide > innerWidth) {
        big.style.width = `${Math.round(wide)}px`;
        big.style.maxWidth = 'none';
      }
      open(big);
    };
    img.addEventListener('click', show);
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        show();
      }
    });
  }

  for (const chart of root.querySelectorAll<HTMLElement>('.prose .chart-fig')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zoom-btn';
    btn.setAttribute('aria-label', 'Enlarge chart');
    btn.title = 'Enlarge';
    btn.innerHTML =
      '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
    chart.append(btn);
    // A click on the chart's empty space enlarges it too; a click on a point or bar still reads its value.
    chart.addEventListener('click', (e) => {
      const t = e.target as Element;
      if (chart.classList.contains('zoomed') || chart.classList.contains('hot')) return;
      if (t.closest('.zoom-btn, .pick, .chart-controls, .chart-readout, figcaption, a') || getSelection()?.toString()) return;
      btn.click();
    });
    btn.addEventListener('click', () => {
      const ratio = chart.offsetWidth / chart.offsetHeight;
      const spot = document.createComment('chart');
      chart.before(spot);
      chart.classList.add('zoomed');
      // On a phone the enlarged chart is the wide drawing, to pan; elsewhere it grows to fill the screen.
      chart.style.width = innerWidth <= 600 ? '748px' : `min(94vw, ${(88 * ratio).toFixed(1)}vh)`;
      open(chart, () => {
        chart.classList.remove('zoomed', 'hot');
        chart.style.width = '';
        spot.replaceWith(chart);
        btn.focus();
      });
    });
  }
}
