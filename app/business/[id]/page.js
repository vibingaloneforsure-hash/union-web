import Link from 'next/link';
import { Page } from '../../../components/Auth';
import GoogleMapEmbed from '../../../components/GoogleMapEmbed';
import ReviewSection from '../../../components/ReviewSection';
import EnquiryForm from '../../../components/EnquiryForm';
import JsonLd from '../../../components/JsonLd';
import Stars from '../../../components/Stars';
import {
  buildGoogleMapsUrl,
  fetchBusinessById,
  fetchBusinessReviews,
  getSiteUrl,
  parseCoord,
  slugify,
} from '../../../lib/directory';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { data: b } = await fetchBusinessById(id);

  if (!b) {
    return { title: 'Business not found', robots: { index: false, follow: false } };
  }

  const label = b.service_tag || b.category;
  const ratingNote =
    Number(b.review_count) > 0
      ? ` Rated ${Number(b.rating_avg).toFixed(1)}/5 (${b.review_count} reviews).`
      : '';
  const description = (
    `${b.name} — ${label} in ${b.city}.${ratingNote} ${b.about || b.address || 'View phone number, reviews, and Google Maps directions on Union.'}`
  ).slice(0, 160);

  return {
    title: `${b.name} — ${label} in ${b.city}`,
    description,
    alternates: { canonical: `/business/${b.id}` },
    openGraph: {
      title: `${b.name} | ${label} in ${b.city}`,
      description,
      url: `${getSiteUrl()}/business/${b.id}`,
    },
  };
}

export default async function BusinessProfile({ params }) {
  const { id } = await params;
  const { data: b } = await fetchBusinessById(id);

  if (!b) {
    return (
      <Page title="Business not found">
        <p className="muted">This business may have been removed or is waiting for approval.</p>
        <Link className="btn o" href="/search">Back to search</Link>
      </Page>
    );
  }

  const { data: reviews, tableReady } = await fetchBusinessReviews(b.id);
  const siteUrl = getSiteUrl();
  const label = b.service_tag || b.category;
  const ratingAvg = reviews.length
    ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length
    : Number(b.rating_avg) || 0;
  const reviewCount = reviews.length || Number(b.review_count) || 0;

  const lat = parseCoord(b.latitude, -90, 90);
  const lng = parseCoord(b.longitude, -180, 180);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: b.name,
    description: b.about || `${label} in ${b.city}`,
    url: `${siteUrl}/business/${b.id}`,
    telephone: b.phone || undefined,
    hasMap: buildGoogleMapsUrl(b),
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address || undefined,
      addressLocality: b.city || undefined,
      addressCountry: 'IN',
    },
    ...(lat !== null && lng !== null
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: lat,
            longitude: lng,
          },
        }
      : {}),
    ...(reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(ratingAvg.toFixed(1)),
            reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(reviews.length > 0
      ? {
          review: reviews.slice(0, 5).map(r => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.author_name },
            datePublished: r.created_at,
            reviewBody: r.comment || undefined,
            reviewRating: {
              '@type': 'Rating',
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Directory', item: `${siteUrl}/directory` },
      ...(b.city
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: `${label} in ${b.city}`,
              item: `${siteUrl}/directory/${slugify(label)}/${slugify(b.city)}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: b.city ? 4 : 3,
        name: b.name,
        item: `${siteUrl}/business/${b.id}`,
      },
    ],
  };

  return (
    <Page title={b.name}>
      <JsonLd data={localBusinessSchema} />
      <JsonLd data={breadcrumbSchema} />

      <div className="breadcrumbs muted">
        <Link href="/">Home</Link> / <Link href="/directory">Directory</Link>
        {b.city && (
          <>
            {' / '}
            <Link href={`/directory/${slugify(label)}/${slugify(b.city)}`}>
              {label} in {b.city}
            </Link>
          </>
        )}
      </div>

      <div className={'card' + (b.paid ? ' sp' : '')}>
        <div className="badges">
          {b.paid && <span className="tag">Sponsored</span>}
          {b.service_tag && <span className="tag soft">{b.service_tag}</span>}
        </div>
        <div className="muted">
          {b.category} · {b.city}
        </div>
        <Stars rating={ratingAvg} count={reviewCount} />
        {b.about && <p>{b.about}</p>}
        {b.phone && (
          <p>
            <b>Phone:</b>{' '}
            <a href={'tel:' + b.phone.replace(/[^0-9+]/g, '')}>{b.phone}</a>
          </p>
        )}
        {b.address && (
          <p>
            <b>Address:</b> {b.address}
          </p>
        )}
        <div className="row">
          {b.phone && (
            <a className="btn" href={'tel:' + b.phone.replace(/[^0-9+]/g, '')}>
              Call now
            </a>
          )}
          <a className="btn o" href="#reviews">
            Reviews ({reviewCount})
          </a>
        </div>
      </div>

      <div className="card">
        <h3>Location &amp; Google Maps</h3>
        <GoogleMapEmbed business={b} height={320} />
      </div>

      <ReviewSection
        businessId={b.id}
        businessName={b.name}
        initialReviews={reviews}
        tableReady={tableReady}
      />

      <EnquiryForm businessId={b.id} />
    </Page>
  );
}
