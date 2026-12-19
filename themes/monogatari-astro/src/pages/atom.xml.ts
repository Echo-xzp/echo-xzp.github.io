import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';
import { getAllPosts } from '../utils/posts';

export async function GET(context: APIContext) {
  const posts = await getAllPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.slice(0, 25).map((p) => ({
      title: p.title,
      pubDate: p.date,
      description: p.fragment || p.excerpt,
      link: p.url,
      categories: [p.primaryCategory, ...p.tags],
    })),
  });
}
