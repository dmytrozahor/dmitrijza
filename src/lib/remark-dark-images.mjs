import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { visit } from 'unist-util-visit';

/**
 * Charts in light and dark (chart-style.md section 3): when `![alt](./images/name.png)` has a twin
 * `name-dark.png` next to it, both are rendered; CSS shows the one that matches the site theme
 * (the light one without a theme attribute). Runs before Astro collects images, so both get optimised.
 */
export default function remarkDarkImages() {
  return (tree, file) => {
    const dir = file.path ? dirname(file.path) : undefined;
    if (!dir) return;
    visit(tree, 'image', (node, index, parent) => {
      if (!parent || index === undefined || /^[a-z]+:/i.test(node.url) || /-dark\.[a-z]+$/i.test(node.url)) return;
      const dark = node.url.replace(/(\.[a-z]+)$/i, '-dark$1');
      if (dark === node.url || !existsSync(resolve(dir, decodeURI(dark)))) return;
      const cls = (c) => ({ ...(node.data ?? {}), hProperties: { ...(node.data?.hProperties ?? {}), className: [c] } });
      const twin = { type: 'image', url: dark, alt: node.alt, title: null, data: cls('only-dark') };
      node.data = cls('only-light');
      parent.children.splice(index + 1, 0, twin);
      return index + 2;
    });
  };
}
