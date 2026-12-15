import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg, type OgCard } from '../../lib/og';
import { categoryOf, formatDate, getAllPosts, readingTime } from '../../lib/posts';
import { site } from '../../site.config';

// /og/default.png for ordinary pages, /og/<collection>/<id>.png for every post.
export const getStaticPaths = (async () => {
  const posts = await getAllPosts();
  return [
    { params: { slug: 'default' }, props: { label: 'Articles & notes', title: site.tagline } satisfies OgCard },
    ...posts.map((post) => ({
      params: { slug: `${post.collection}/${post.id}` },
      props: {
        label: categoryOf(post)?.title ?? 'Blog',
        title: post.data.title,
        meta: `${formatDate(post.data.date)} · ${readingTime(post.body)} min read`,
      } satisfies OgCard,
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderOg(props as OgCard)), {
    headers: { 'Content-Type': 'image/png' },
  });
