import type { APIRoute, GetStaticPaths } from 'astro';
import { chartPng } from '../../charts/server';
import { getAllPosts } from '../../lib/posts';

// /charts/<name>.<lang>.png for every chart in a published post (in dev also drafts).
export const getStaticPaths = (async () => {
  const names = new Set<string>();
  for (const post of await getAllPosts())
    for (const v of post.variants)
      for (const m of (v.body ?? '').matchAll(/\]\(chart:([\w-]+)/g)) names.add(`${m[1]}.${v.lang}`);
  return [...names].map((name) => ({ params: { name } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const [, name, lang] = /^(.+)\.(\w+)$/.exec(params.name!)!;
  return new Response(new Uint8Array(await chartPng(name, lang)), { headers: { 'Content-Type': 'image/png' } });
};
