import Link from 'next/link';
import BusinessCard from '../../components/BusinessCard';
import SearchForm from '../../components/SearchForm';
import GooglePlacesPanel from '../../components/GooglePlacesPanel';
import JsonLd from '../../components/JsonLd';
import Stars from '../../components/Stars';
import { Page } from '../../components/Auth';
import {
  buildDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsSearchUrl,
  fetchApprovedBusinesses,
  getSiteUrl,
  slugify,
} from '../../lib/directory';
import { SERVICES } from '../../lib/supabase';

export const dynamic = 'force-dynamic';

function firstParam(val) {
  return Array.isArray(val) ? val[0] || '' : val || '';
}

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const q = firstParam(sp.q).trim();
  const city = firstParam(sp.city).trim();
  const cat = firstParam(sp.cat).trim();
  const topic = q || cat || 'Local Businesses';
  const where = city ? ` in ${city}` : ' Near You';

  return {
    title: `Best ${topic}${where}`,
    description: `Find top-rated ${topic.toLowerCase()}${where.toLowerCase()} on Union. Compare customer reviews, ratings, directions, and Google Maps listings.`,
    alternates: {
      canonical: q && city ? `/directory/${slugify(q)}/${slugify(city)}` : '/search',
    },
  };
}

export default async function Search({ searchParams }) {
  const sp = await searchParams;
  const q = firstParam(sp.q).trim();
  const city = firstParam(sp.city).trim();
  const cat = firstParam(sp.cat).trim();
  const lat = firstParam(sp.lat).trim();
  const lng = firstParam(sp.lng).trim();
  const sortRaw = firstParam(sp.sort).trim();
  const sort = ['top', 'reviews', 'nearest', 'newest'].includes(sortRaw) ? sortRaw : 'top';

  const { data: list, error, configured, schemaReady } = await fetchApprovedBusinesses({
    q,
    city,
    cat,
    sort,
    lat,
    lng,
    limit: 60,
  });

  const siteUrl = getSiteUrl();
  const topPick = list.find(b => b.is_top_pick) || null;
  const mapQuery = q || cat || '';
  const embedUrl = buildGoogleMapsEmbedUrl({ query: mapQuery, city });
  const externalSearchUrl = buildGoogleMapsSearchUrl(mapQuery, city);

  const heading = q
    ? `Best ${q}${city ? ` in ${city}` : ' near you'}`
    : cat
      ? `${cat}${city ? ` in ${city}` : ''}`
      : city
        ? `Top businesses in ${city}`
        : 'Search local businesses';

  const itemListSchema =
    list.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: heading,
          itemListElement: list.slice(0, 20).map((b, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${siteUrl}/business/${b.id}`,
            name: b.name,
          })),
        }
      : null;

  return (
    <Page title={heading} wide>
      <JsonLd data={itemListSchema} />

      <SearchForm q={q} city={city} cat={cat} sort={sort} lat={lat} lng={lng} showSort />

      <div className="row muted">
        {cat && (
          <span>
            Category: <b>{cat}</b> · <Link href="/search">Show all</Link>
          </span>
        )}
        {sort === 'nearest' && lat && lng && (
          <span>Sorted by nearest to your location</span>
        )}
        {!q && !cat && (
          <span>
            Popular:{' '}
            {SERVICES.slice(0, 5).map((s, i) => (
              <span key={s.slug}>
                {i > 0 && ' · '}
                <Link href={'/search?q=' + encodeURIComponent(s.name)}>{s.name}</Link>
              </span>
            ))}
          </span>
        )}
      </div>

      {!configured && (
        <p className="note">
          Connect your Supabase environment variables in <code>.env.local</code> to load Union directory listings. You can still browse the Google Maps directory below.
        </p>
      )}
      {configured && !schemaReady && (
        <p className="note">
          Ratings and map coordinates are ready to enable — run <code>supabase/migrations/001_directory_maps_reviews.sql</code> in Supabase SQL Editor.
        </p>
      )}

      {topPick && (
        <section className="card top-banner">
          <div className="badges">
            <span className="tag top">Top listed recommendation</span>
            {topPick.paid && <span className="tag">Sponsored</span>}
          </div>
          <h3>{topPick.name}</h3>
          <div className="muted">
            {topPick.service_tag || topPick.category} · {topPick.city}
          </div>
          <Stars rating={topPick.rating_avg} count={topPick.review_count} />
          {topPick.about && <p>{topPick.about}</p>}
          {topPick.address && <p className="muted">{topPick.address}</p>}
          <div className="row">
            <Link className="btn" href={'/business/' + topPick.id}>View profile &amp; reviews</Link>
            <a className="btn o" href={buildDirectionsUrl(topPick)} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
            {topPick.phone && (
              <a className="btn ghost" href={'tel:' + topPick.phone.replace(/[^0-9+]/g, '')}>
                Call {topPick.phone}
              </a>
            )}
          </div>
        </section>
      )}

      {error ? (
        <p className="note">Could not load Union listings right now. Please try again.</p>
      ) : list.length > 0 ? (
        <div className="stack">
          <h3>Union directory ({list.length} {list.length === 1 ? 'shop' : 'shops'})</h3>
          <div className="grid">
            {list.map((b, i) => (
              <BusinessCard key={b.id} b={b} rank={i + 1} />
            ))}
          </div>
        </div>
      ) : configured ? (
        <div className="card stack">
  <h3>Not on Union yet</h3>
  <p>
    We have no Union listing for {q || cat || 'this search'}{city ? ` in ${city}` : ''} yet.
    Many small shops are already on Google Maps, so check there first.
  </p>
  <div className="row">
    <a className="btn" href={externalSearchUrl} target="_blank" rel="noopener noreferrer">
      See on Google Maps
    </a>
    <a className="btn o" href="tel:7986743317">Call Union: 7986743317</a>
    <a className="btn ghost" href="mailto:pranavverma.raj509@gmail.com">Email us</a>
  </div>
  <p className="muted">
    Know a good shop for this? <Link href="/contact">Tell us and we will add it</Link>.
  </p>
</div>
      ) : null}

      <GooglePlacesPanel
        query={mapQuery}
        city={city}
        lat={lat}
        lng={lng}
        sort={sort === 'newest' ? 'top' : sort}
        initialEmbedUrl={embedUrl}
        externalSearchUrl={externalSearchUrl}
      />
    </Page>
  );
}
