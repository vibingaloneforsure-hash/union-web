import { SERVICES, POPULAR_CITIES } from '../lib/supabase';
import { fetchAllApprovedForSitemap, getSiteUrl, slugify } from '../lib/directory';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/search`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/directory`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/help`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  // Key service x city SEO landing pages
  const dirPairs = new Set();
  for (const s of SERVICES.slice(0, 10)) {
    for (const c of POPULAR_CITIES.slice(0, 6)) {
      dirPairs.add(`${s.slug}/${slugify(c)}`);
    }
  }

  const businesses = await fetchAllApprovedForSitemap();
  for (const b of businesses) {
    const citySlug = slugify(b.city);
    if (!citySlug) continue;
    const svcSlug = slugify(b.service_tag || b.category);
    if (svcSlug) dirPairs.add(`${svcSlug}/${citySlug}`);
  }

  const directoryRoutes = Array.from(dirPairs).map(pair => ({
    url: `${siteUrl}/directory/${pair}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const businessRoutes = businesses.map(b => ({
    url: `${siteUrl}/business/${b.id}`,
    lastModified: new Date(b.updated_at || b.created_at || now),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...directoryRoutes, ...businessRoutes];
}
