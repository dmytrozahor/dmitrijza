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
    // Section pages: `start: true` pins the article as "Start here" (else the oldest one is used), and
    // `keyIdea` is the formula or phrase shown beside it (else the description).
    start: z.boolean().optional(),
    keyIdea: z.string().optional(),
    // Custom Telegram caption (plain text); defaults to title + description.
    telegramCaption: z.string().optional(),
    // Photos for the Telegram album (paths relative to this file, max 10); default: cover + images in the text.
    telegramPhotos: z.array(z.string()).max(10).optional(),
    // Extra search keywords (meta keywords and JSON-LD), on top of tags.
    keywords: z.array(z.string()).optional(),
    // Where the post is about: adds geo meta tags and a schema.org Place.
    place: z
      .object({
        name: z.string(),
        description: z.string().optional(),
        street: z.string().optional(),
        postalCode: z.string().optional(),
        locality: z.string().optional(),
        district: z.string().optional(),
        region: z.string().optional(),
        // ISO 3166-2 code for geo.region, e.g. DE-BW
        regionCode: z.string().optional(),
        country: z.string().optional(),
        lat: z.number().optional(),
        lon: z.number().optional(),
      })
      .optional(),
    // When the place was visited.
    visited: z.coerce.date().optional(),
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
