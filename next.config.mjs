import { readFileSync } from 'node:fs';

// Repeated articles and the one version of each that is kept.
const articleRedirects = JSON.parse(
  readFileSync(new URL('./src/data/articleRedirects.json', import.meta.url), 'utf8')
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/news',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
          { key: 'CDN-Cache-Control', value: 'no-store' },
          { key: 'Vercel-CDN-Cache-Control', value: 'no-store' },
        ],
      },
      {
        source: '/guides',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
          { key: 'CDN-Cache-Control', value: 'no-store' },
          { key: 'Vercel-CDN-Cache-Control', value: 'no-store' },
        ],
      },
      {
        source: '/tools',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
          { key: 'CDN-Cache-Control', value: 'no-store' },
          { key: 'Vercel-CDN-Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      ...Object.entries(articleRedirects).map(([from, to]) => ({
        source: `/article/${from}`,
        destination: `/article/${to}`,
        permanent: true,
      })),
      { source: '/glossary/glossary', destination: '/glossary', permanent: true },
      { source: '/glossary/churn-rate', destination: '/glossary/churn', permanent: true },
      { source: '/feed.xml', destination: '/feed', permanent: true },
      { source: '/rss.xml', destination: '/feed', permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/graphql',
        destination: 'https://cms.crmdaily.co/graphql',
      },
      {
        source: '/api/subscribe',
        destination: 'https://cms.crmdaily.co/wp-json/crmdaily/v1/subscribe',
      },
    ];
  },
  images: {
    domains: ['cms.crmdaily.co', 'images.unsplash.com'],
  },
};
export default nextConfig;