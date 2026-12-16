import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000;

const stringOrArray = z
  .union([z.array(z.union([z.string(), z.number()])), z.string(), z.number(), z.null()])
  .optional()
  .transform((val) => {
    if (!val) return [] as string[];
    if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
    return [String(val).trim()].filter(Boolean);
  });

/**
 * Hexo frontmatter dates were authored in Asia/Shanghai (+08:00) without an explicit offset.
 * js-yaml parses naive YAML timestamps as UTC Dates, which shifts them +8h from the true instant.
 * Convert them back to the exact UTC instant corresponding to Asia/Shanghai wall-clock time.
 */
const shanghaiDate = z
  .union([z.date(), z.string(), z.number(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined || val === null || val === '') return undefined;
    if (val instanceof Date) {
      if (Number.isNaN(val.getTime())) return undefined;
      return new Date(val.getTime() - SHANGHAI_OFFSET_MS);
    }
    const raw = String(val).trim();
    if (!raw) return undefined;
    if (/[Zz]$|[+-]\d{2}:?\d{2}$/.test(raw)) {
      const parsed = new Date(raw);
      return Number.isNaN(parsed.getTime()) ? undefined : parsed;
    }
    const iso = raw.includes('T') ? raw : raw.replace(' ', 'T');
    const withSeconds = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00` : iso;
    const parsed = new Date(`${withSeconds}+08:00`);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  });

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.union([z.string(), z.number()]).optional().transform((v) => (v ? String(v) : '無題')),
    date: shanghaiDate,
    updated: shanghaiDate,
    tags: stringOrArray,
    categories: stringOrArray,
    abbrlink: z
      .union([z.string(), z.number(), z.null()])
      .optional()
      .transform((v) => (v !== undefined && v !== null && String(v).trim() !== '' ? String(v).trim() : undefined)),
    cover: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    keywords: stringOrArray,
    fragment: z.string().nullable().optional(),
  }),
});

export const collections = { posts };
