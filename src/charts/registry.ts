import type { ChartDef } from './define';

const modules = import.meta.glob<{ default: ChartDef }>('/content/charts/*.ts');
const name = (path: string) => path.replace(/^.*\/|\.ts$/g, '');
const loaders = new Map(Object.entries(modules).map(([path, load]) => [name(path), load]));

export async function loadChart(id: string): Promise<ChartDef> {
  const load = loaders.get(id);
  if (!load) throw new Error(`Unknown chart "${id}": there is no content/charts/${id}.ts`);
  return (await load()).default;
}
