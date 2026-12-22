// Server-only access to WordPress. Browser components use postsClient.js.
//
// Two rules keep article pages from ever loading empty:
//   1. Results are cached and shared, so visitors do not each hit WordPress.
//   2. A WordPress failure THROWS. Only a real "no such post" answer returns
//      null. Pages turn null into a 404 and a throw into a 5xx (or keep
//      serving the last good copy), never into a blank page with status 200.
import { unstable_cache } from 'next/cache';
import redirects from '../data/articleRedirects.json';

const WP_GRAPHQL_URL = process.env.WP_GRAPHQL_URL || 'https://cms.crmdaily.co/graphql';

const REVALIDATE_SECONDS = 300;
const MAX_FETCH = 2000;
const PAGE_SIZE = 100;
const MAX_ATTEMPTS = 4;
const MAX_PARALLEL = 5;

function getColor(categoryName) {
  const map = {
    'CRM News': 'blue', 'HubSpot': 'purple', 'Salesforce': 'blue',
    'Automation': 'green', 'RevOps': 'purple', 'GTM Strategy': 'amber',
    'Tool Review': 'green', 'How-To Guide': 'red', 'How-To-Guide': 'red',
    'AI in Sales': 'purple', 'Sales Tech': 'green', 'RevOps Intelligence': 'purple',
  };
  return map[categoryName] || 'blue';
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

function cleanExcerpt(html) {
  if (!html) return '';
  let text = html.replace(/<[^>]+>/g, '');
  text = text
    .replace(/&hellip;/g, '…').replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"')
    .replace(/&#8217;/g, "'").replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"').replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, '–').replace(/&#8212;/g, '—')
    .replace(/\[&hellip;\]/g, '').replace(/\[…\]/g, '').trim();
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
  return sentences.slice(0, 2).join(' ').trim() || text.slice(0, 200);
}

function transformPost(post) {
  const categoryName = post.categories?.nodes?.[0]?.name || 'CRM News';
  return {
    id: post.databaseId,
    slug: post.slug,
    title: post.title,
    excerpt: cleanExcerpt(post.excerpt),
    content: post.content,
    date: formatDate(post.date),
    // Keep raw ISO dates for schema markup
    datePublished: post.date || null,
    dateModified: post.modified || post.date || null,
    category: categoryName,
    color: getColor(categoryName),
    featuredImage: post.featuredImage?.node?.sourceUrl || null,
  };
}

// At most MAX_PARALLEL requests at once from one server instance, so a crawler
// opening many uncached articles together does not overload WordPress.
let active = 0;
const waiting = [];
async function withSlot(fn) {
  if (active >= MAX_PARALLEL) await new Promise((resolve) => waiting.push(resolve));
  else active++;
  try {
    return await fn();
  } finally {
    const next = waiting.shift();
    if (next) next(); // hands this slot straight to the next request
    else active--;
  }
}

async function requestOnce(query, variables) {
  const res = await fetch(WP_GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`WordPress answered ${res.status}`);
  const json = await res.json();
  if (json.errors?.length || !json.data) {
    throw new Error('WordPress GraphQL error: ' + (json.errors?.[0]?.message || 'no data'));
  }
  return json.data;
}

async function wpQuery(query, variables = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await withSlot(() => requestOnce(query, variables));
    } catch (err) {
      if (attempt >= MAX_ATTEMPTS) throw err;
      await new Promise((r) => setTimeout(r, 400 * 2 ** (attempt - 1)));
    }
  }
}

const LIST_QUERY = `
  query GetPosts($first: Int!, $after: String) {
    posts(first: $first, after: $after, where: { status: PUBLISH }) {
      nodes {
        databaseId
        slug
        title
        excerpt
        date
        modified
        featuredImage { node { sourceUrl } }
        categories { nodes { name } }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

const POST_QUERY = `
  query GetPostBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      databaseId
      slug
      title
      excerpt
      content
      date
      modified
      featuredImage { node { sourceUrl } }
      categories { nodes { name } }
    }
  }
`;

// The whole archive, newest first. Repeats that redirect to another article
// are left out, so they disappear from every list, the feed and the sitemap.
const cachedPosts = unstable_cache(
  async () => {
    const nodes = [];
    let after = null;
    while (nodes.length < MAX_FETCH) {
      const { posts } = await wpQuery(LIST_QUERY, { first: PAGE_SIZE, after });
      nodes.push(...posts.nodes);
      if (!posts.pageInfo.hasNextPage || !posts.pageInfo.endCursor) break;
      after = posts.pageInfo.endCursor;
    }
    return nodes.filter((p) => !Object.hasOwn(redirects, p.slug)).map(transformPost);
  },
  ['wp-posts-v1', JSON.stringify(Object.keys(redirects).length)],
  { revalidate: REVALIDATE_SECONDS, tags: ['posts'] }
);

const cachedPost = unstable_cache(
  async (slug) => {
    const { post } = await wpQuery(POST_QUERY, { slug });
    return post ? transformPost(post) : null;
  },
  ['wp-post-v1'],
  { revalidate: REVALIDATE_SECONDS, tags: ['posts'] }
);

// Requests that arrive together share one lookup instead of each fetching the
// whole archive before the cache is filled.
let postsLookup = null;

// Throws if WordPress cannot be reached and nothing is cached.
export async function getPosts(first = 100) {
  postsLookup ??= cachedPosts().finally(() => { postsLookup = null; });
  return (await postsLookup).slice(0, first);
}

// null means the post does not exist. Throws if WordPress cannot be reached.
export async function getPostBySlug(slug) {
  return cachedPost(slug);
}
