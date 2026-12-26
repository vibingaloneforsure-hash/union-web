import Link from 'next/link';
import { CATS } from '../lib/supabase';
import { buildDirectionsUrl, formatDistance } from '../lib/directory';
import Stars from './Stars';

export default function BusinessCard({ b, rank }) {
  const colour = Math.max(CATS.indexOf(b.category), 0) % 6;
  const dist = formatDistance(b.distance_km);
  const label = b.service_tag ? `${b.service_tag} · ${b.city}` : `${b.category} · ${b.city}`;
  const directions = buildDirectionsUrl(b);

  return (
    <article className={'card shop' + (b.is_top_pick ? ' top-pick' : b.paid ? ' sp' : '')}>
      <Link className={'board c' + colour} href={'/business/' + b.id}>
        <strong>{b.name}</strong>
        {b.service_tag && <small>{b.service_tag}</small>}
      </Link>
      <div className="body">
        <div className="badges">
          {b.is_top_pick && <span className="tag top">Top listed #{rank || 1}</span>}
          {b.paid && <span className="tag">Sponsored</span>}
          {dist && <span className="tag soft">{dist}</span>}
        </div>
        <div className="muted">{label}</div>
        <Stars rating={b.rating_avg} count={b.review_count} compact />
        {b.address && <p className="card-addr muted">{b.address}</p>}
        <div className="row card-actions">
          <Link className="btn o" href={'/business/' + b.id}>View details</Link>
          <a className="btn ghost" href={directions} target="_blank" rel="noopener noreferrer">
            Directions
          </a>
        </div>
      </div>
    </article>
  );
}
