import type { ChartDef } from './define';
import type { DiagramDef } from './diagram';

const modules = import.meta.glob<{ default: ChartDef | DiagramDef }>('/content/charts/*.ts');
const name = (path: string) => path.replace(/^.*\/|\.ts$/g, '');
const loaders = new Map(Object.entries(modules).map(([path, load]) => [name(path), load]));

export async function loadChart(id: string): Promise<ChartDef | DiagramDef> {
  const load = loaders.get(id);
  if (!load) throw new Error(`Unknown chart "${id}": there is no content/charts/${id}.ts`);
  return (await load()).default;
}
