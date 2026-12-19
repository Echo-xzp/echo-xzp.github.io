import type { APIRoute } from 'astro';
import { getAllPosts, formatDate } from '../utils/posts';

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();
  const payload = posts.map((p) => ({
    title: p.title,
    url: p.url,
    date: formatDate(p.date),
    category: p.primaryCategory,
    tags: p.tags,
    excerpt: p.excerpt,
    fragment: p.fragment,
    content: p.plainText,
  }));

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
