import { defineCollection, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { categoryKeys } from './site.config';
import { illustrationNames } from './lib/illustrations.mjs';
import { langs } from './i18n';

// Every post is a Markdown file in /content/articles or /content/blog.
// Push a new .md file to GitHub and the workflow publishes it.
const schema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    // Header image above the article, relative to the Markdown file: `cover: ./images/my-cover.jpg`
    cover: image().optional(),
    coverAlt: z.string().default(''),
    // Built-in header illustration, used when there is no cover: math | network | orbit | stream | layers
    illustration: z.enum(illustrationNames).optional(),
    // Language of this file. A translation is <slug>.<lang>.md next to <slug>.md.
    lang: z.enum(langs).optional(),
    // Telegram auto-post: false opts out; true posts even without a Ukrainian version.
    telegram: z.boolean().optional(),
  });

// Keep the full file name (minus .md) as the entry id, so "<slug>.uk" stays apart from "<slug>".
// lib/posts.ts groups the language versions of one slug into one post.
const generateId = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '').toLowerCase().replace(/\s+/g, '-');

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/articles', generateId }),
  schema: (ctx) =>
    schema(ctx).extend({
      category: z.enum(categoryKeys).default('programming'),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/blog', generateId }),
  schema,
});

export const collections = { articles, blog };
