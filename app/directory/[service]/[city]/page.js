import Link from 'next/link';
import BusinessCard from '../../../../components/BusinessCard';
import SearchForm from '../../../../components/SearchForm';
import GooglePlacesPanel from '../../../../components/GooglePlacesPanel';
import JsonLd from '../../../../components/JsonLd';
import Stars from '../../../../components/Stars';
import { Page } from '../../../../components/Auth';
import { SERVICES, POPULAR_CITIES } from '../../../../lib/supabase';
import {
  buildDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsSearchUrl,
  fetchApprovedBusinesses,
  findServiceBySlug,
  getSiteUrl,
  slugify,
  unslugify,
} from '../../../../lib/directory';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { service, city } = await params;
  const matched = findServiceBySlug(service);
  const serviceName = matched ? matched.name : unslugify(service);
  const cityName = unslugify(city);

  return {
    title: `Best ${serviceName} in ${cityName} — Reviews & Map`,
    description: `Compare the top-rated ${serviceName.toLowerCase()} shops and providers in ${cityName}. Read customer reviews, check ratings, and open directions on Google Maps.`,
    alternates: {
      canonical: `/directory/${slugify(service)}/${slugify(city)}`,
    },
  };
}

export default async function ServiceCityPage({ params }) {
  const { service, city } = await params;
  const matched = findServiceBySlug(service);
  const serviceName = matched ? matched.name : unslugify(service);
  const cityName = unslugify(city);

  const { data: list, configured } = await fetchApprovedBusinesses({
    q: serviceName,
    city: cityName,
    sort: 'top',
    limit: 50,
  });

  const siteUrl = getSiteUrl();
  const topPick = list.find(b => b.is_top_pick) || null;
  const embedUrl = buildGoogleMapsEmbedUrl({ query: serviceName, city: cityName });
  const externalSearchUrl = buildGoogleMapsSearchUrl(serviceName, cityName);

  const itemListSchema =
    list.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `Best ${serviceName} in ${cityName}`,
          itemListElement: list.slice(0, 20).map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${siteUrl}/business/${b.id}`,
            name: b.name,
          })),
        }
      : null;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Directory', item: `${siteUrl}/directory` },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${serviceName} in ${cityName}`,
        item: `${siteUrl}/directory/${slugify(service)}/${slugify(city)}`,
      },
    ],
  };

  return (
    <Page title={`Best ${serviceName} in ${cityName}`} wide>
      <JsonLd data={itemListSchema} />
      <JsonLd data={breadcrumbSchema} />

      <div className="breadcrumbs muted">
        <Link href="/">Home</Link> / <Link href="/directory">Directory</Link> / {serviceName} in {cityName}
      </div>

      <p className="muted">
        Compare top-listed {serviceName.toLowerCase()} services in {cityName}, ranked by customer ratings and review volume, with Google Maps directions.
      </p>

      <SearchForm q={serviceName} city={cityName} sort="top" showSort />

      {topPick && (
        <section className="card top-banner">
          <div className="badges">
            <span className="tag top">Top listed in {cityName}</span>
            {topPick.paid && <span className="tag">Sponsored</span>}
          </div>
          <h3>{topPick.name}</h3>
          <Stars rating={topPick.rating_avg} count={topPick.review_count} />
          {topPick.about && <p>{topPick.about}</p>}
          {topPick.address && <p className="muted">{topPick.address}</p>}
          <div className="row">
            <Link className="btn" href={'/business/' + topPick.id}>View profile &amp; reviews</Link>
            <a className="btn o" href={buildDirectionsUrl(topPick)} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          </div>
        </section>
      )}

      {list.length > 0 ? (
        <section className="stack">
          <h3>Top {serviceName} listings on Union ({list.length})</h3>
          <div className="grid">
            {list.map((b, i) => (
              <BusinessCard key={b.id} b={b} rank={i + 1} />
            ))}
          </div>
        </section>
      ) : configured ? (
        <p className="card">
          No {serviceName.toLowerCase()} businesses are listed on Union in {cityName} yet. Check the live Google Maps directory below, or{' '}
          <Link href="/contact">submit your shop</Link>.
        </p>
      ) : null}

      <GooglePlacesPanel
        query={serviceName}
        city={cityName}
        sort="top"
        initialEmbedUrl={embedUrl}
        externalSearchUrl={externalSearchUrl}
      />

      <section className="card stack">
        <h3>Related searches in {cityName}</h3>
        <div className="chips left">
          {SERVICES.filter(s => s.slug !== slugify(service)).slice(0, 8).map(s => (
            <Link key={s.slug} className="chip small" href={`/directory/${s.slug}/${slugify(city)}`}>
              {s.name} in {cityName}
            </Link>
          ))}
        </div>
        <h3>{serviceName} in other cities</h3>
        <div className="chips left">
          {POPULAR_CITIES.filter(c => slugify(c) !== slugify(city)).slice(0, 8).map(c => (
            <Link key={c} className="chip small" href={`/directory/${slugify(service)}/${slugify(c)}`}>
              {serviceName} in {c}
            </Link>
          ))}
        </div>
      </section>
    </Page>
  );
}
