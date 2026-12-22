// Article lists for browser components. They come from our own cached
// /api/posts route, so a page view never makes the visitor's browser download
// the whole archive from WordPress.
const pending = new Map();

function load(limit) {
  if (!pending.has(limit)) {
    const request = fetch(`/api/posts?limit=${limit}`)
      .then((res) => {
        if (!res.ok) throw new Error(`/api/posts answered ${res.status}`);
        return res.json();
      })
      .catch((err) => {
        pending.delete(limit); // allow a later retry
        console.error('Could not load posts:', err);
        return { posts: [], total: 0, tools: 0 };
      });
    pending.set(limit, request);
  }
  return pending.get(limit);
}

export async function getPosts(limit = 20) {
  return limit > 0 ? (await load(limit)).posts : [];
}

export async function getPostStats() {
  const { total, tools, categories } = await load(10);
  return { total, tools, categories: categories || [] };
}
