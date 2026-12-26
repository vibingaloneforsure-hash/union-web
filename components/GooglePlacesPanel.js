'use client';
import { useEffect, useState } from 'react';
import { buildDirectionsUrl, formatDistance } from '../lib/directory';
import Stars from './Stars';

export default function GooglePlacesPanel({
  query = '',
  city = '',
  lat = '',
  lng = '',
  sort = 'top',
  initialEmbedUrl = '',
  externalSearchUrl = 'https://www.google.com/maps',
}) {
  const [state, setState] = useState({
    loading: Boolean(query || city),
    configured: false,
    source: null,
    places: [],
    error: null,
  });

  useEffect(() => {
    if (!query && !city) {
      setState({ loading: false, configured: false, source: null, places: [], error: null });
      return;
    }
    let cancelled = false;
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (city) params.set('city', city);
    if (lat) params.set('lat', lat);
    if (lng) params.set('lng', lng);
    if (sort) params.set('sort', sort);

    fetch('/api/places?' + params.toString())
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        setState({
          loading: false,
          configured: Boolean(data.configured),
          source: data.source || null,
          places: Array.isArray(data.places) ? data.places : [],
          error: data.error || null,
        });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ loading: false, configured: false, source: null, places: [], error: null });
      });

    return () => {
      cancelled = true;
    };
  }, [query, city, lat, lng, sort]);

  const isGeoapify = state.source === 'geoapify';
  const heading = query
    ? `Nearby map directory for "${query}"${city ? ` in ${city}` : ''}`
    : city
      ? `Nearby map directory in ${city}`
      : 'Explore on Google Maps';

  return (
    <section className="stack maps-panel">
      <div className="panel-head">
        <div>
          <h3>{heading}</h3>
          <p className="muted">
            {state.source === 'google'
              ? 'Live results from Google Maps, ranked by weighted rating and review count.'
              : isGeoapify
                ? 'Live nearby shops from OpenStreetMap (via Geoapify), plus Google Maps directions.'
                : 'Interactive Google Maps view for shops and services matching your search.'}
          </p>
        </div>
        <a className="btn o" href={externalSearchUrl} target="_blank" rel="noopener noreferrer">
          Open full Google Maps
        </a>
      </div>

      {initialEmbedUrl && (
        <div className="map-frame" style={{ height: 340 }}>
          <iframe
            title={heading}
            src={initialEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      )}

      {state.loading && (query || city) && <p className="muted">Finding nearby shops on the map…</p>}
      {state.error && <p className="note">{state.error}</p>}

      {state.configured && !state.loading && !state.error && state.places.length === 0 && (query || city) && (
        <p className="card muted">
          No extra map listings were found for this search yet. Try a broader city name or open full Google Maps above.
        </p>
      )}

      {state.configured && state.places.length > 0 && (
        <>
          <div className="grid">
            {state.places.map((p, idx) => {
              const dist = formatDistance(p.distance_km);
              return (
                <article key={p.id} className={'card' + (p.is_top_pick ? ' top-pick' : '')}>
                  <div className="badges">
                    {p.is_top_pick && state.source === 'google' && (
                      <span className="tag top">Top rated on Google Maps</span>
                    )}
                    {isGeoapify && <span className="tag soft">Map listing</span>}
                    {idx > 0 && p.review_count > 0 && <span className="tag soft">#{idx + 1}</span>}
                    {p.open_now === true && <span className="tag open">Open now</span>}
                    {p.open_now === false && <span className="tag soft">Closed</span>}
                    {dist && <span className="tag soft">{dist}</span>}
                  </div>
                  <h3>{p.name}</h3>
                  <div className="muted">{p.category}</div>
                  {state.source === 'google' ? (
                    <Stars rating={p.rating_avg} count={p.review_count} compact />
                  ) : (
                    <span className="muted" style={{ fontSize: 14 }}>Ratings available on Union / Google Maps</span>
                  )}
                  {p.address && <p className="card-addr muted">{p.address}</p>}
                  {p.phone && (
                    <p>
                      <a href={'tel:' + p.phone.replace(/[^0-9+]/g, '')}>{p.phone}</a>
                    </p>
                  )}
                  <div className="row card-actions">
                    <a
                      className="btn o"
                      href={p.google_maps_url || buildDirectionsUrl(p)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on Maps
                    </a>
                    <a className="btn ghost" href={buildDirectionsUrl(p)} target="_blank" rel="noopener noreferrer">
                      Directions
                    </a>
                    {p.website && (
                      <a className="btn ghost" href={p.website} target="_blank" rel="noopener noreferrer">
                        Website
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <small className="muted">
            {isGeoapify ? (
              <>
                Location data ©{' '}
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                  OpenStreetMap
                </a>{' '}
                contributors · Powered by{' '}
                <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">
                  Geoapify
                </a>
                .
              </>
            ) : (
              'Live ratings, review counts, and opening status are powered by Google Maps.'
            )}
          </small>
        </>
      )}
    </section>
  );
}
