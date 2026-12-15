// The site's symbol: a minimal alpaca in profile (facing right), drawn on a 64x64 grid.
// Used by the header/home mark (src/components/Mark.astro), the icons (scripts/make-icons.mjs) and the share image.

/** Silhouette: woolly back of the head, two ears, short snout; the neck runs off the bottom edge. */
export const ALPACA_PATH =
  'M24 60 L24.5 37 C22 35.5 21 33 22.5 31 C20.5 29.5 20.5 26.5 22.5 25.5 C20.5 23.5 21.5 20 24 19.5 ' +
  'C23.5 17 25.5 15 28 15.5 L26.2 8.5 C26 6.3 28.6 5.8 29.4 7.6 L31.6 14 L33 8 C33.6 5.9 36.4 6.4 36.2 8.6 ' +
  'L35.4 15.3 C37.5 15.5 39.2 17.5 39 20 L44.5 21.5 C47 22.2 48 24.5 47 26.8 C46.2 28.6 44.2 29.2 42.2 28.8 ' +
  'L38.5 28.2 C38 30 37.6 32.2 37.6 35 L38.6 60 L39 90 L23.6 90 Z';
export const EYE = { cx: 35.6, cy: 21.8, r: 1.6 };
export const ACCENT = '#4c2fb3';

/**
 * Transform that enlarges the alpaca around its head. Small icons use a bigger zoom so the ears and
 * snout survive at 16-32 px; the neck is cut off by the square's edge.
 */
export const zoomTransform = (zoom) => `translate(${32 - 34 * zoom} ${24 - 20 * zoom}) scale(${zoom})`;

/** Complete SVG: violet rounded square with the white alpaca. */
export function alpacaSvg({ zoom = 1.15, eye = true, radius = 12, background = ACCENT, size } = {}) {
  const dims = size ? ` width="${size}" height="${size}"` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${dims}>` +
    `<clipPath id="m"><rect width="64" height="64" rx="${radius}"/></clipPath>` +
    `<rect width="64" height="64" rx="${radius}" fill="${background}"/>` +
    `<g clip-path="url(#m)"><g transform="${zoomTransform(zoom)}"><path fill="#fff" d="${ALPACA_PATH}"/>` +
    (eye ? `<circle cx="${EYE.cx}" cy="${EYE.cy}" r="${EYE.r}" fill="${background}"/>` : '') +
    `</g></g></svg>`
  );
}
