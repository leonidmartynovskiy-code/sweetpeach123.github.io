import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// A date-only value (2026-07-13) is a calendar day, not UTC midnight: read it as noon UTC
// so the visible America/New_York label shows the same day as the frontmatter and JSON-LD.
const calendarDate = z.preprocess(
  (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00Z`
    : v instanceof Date && v.getUTCHours() === 0 && v.getUTCMinutes() === 0 ? new Date(v.getTime() + 12 * 3600e3) : v),
  z.coerce.date()
);

// Blog collection. Markdown files live in src/content/blog/.
// The frontmatter schema below matches the article exactly — keep these field
// names in the .md files or the build will fail validation.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),  // shorter <title> tag when the H1 headline is long
    description: z.string(),
    slug: z.string(),
    pubDate: calendarDate,
    // Date of the last substantive rewrite on the same URL (not cosmetic edits). Shown as
    // "Updated" and sent as dateModified; set it by hand only for real content updates.
    updatedDate: calendarDate.optional(),
    heroImage: z.string(),       // path under /images/, e.g. /images/pool-deck-pavers-south-florida.jpg
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
