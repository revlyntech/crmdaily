import { getPosts } from '../../../lib/wordpress';
import { isToolArticle } from '../../../lib/categories';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const asked = parseInt(new URL(request.url).searchParams.get('limit'), 10);
  const limit = Math.min(1000, Math.max(1, asked || 20));
  try {
    const all = await getPosts(1000);
    return Response.json(
      {
        posts: all.slice(0, limit),
        total: all.length,
        tools: all.filter(isToolArticle).length,
        categories: [...new Set(all.map((p) => p.category))],
      },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400' } }
    );
  } catch (err) {
    console.error('api/posts:', err.message);
    return Response.json({ error: 'Articles are temporarily unavailable' }, { status: 503 });
  }
}
