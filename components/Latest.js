import Link from 'next/link';
import BusinessCard from './BusinessCard';
import { fetchApprovedBusinesses } from '../lib/directory';

export default async function Latest() {
  const { data: list } = await fetchApprovedBusinesses({ sort: 'top', limit: 6 });
  if (!list.length) return null;

  return (
    <section className="s">
      <div className="w stack">
        <div className="panel-head">
          <h2>Top-rated shops on Union</h2>
          <Link className="btn o" href="/search?sort=top">See all shops</Link>
        </div>
        <div className="grid">
          {list.map((b, i) => (
            <BusinessCard key={b.id} b={b} rank={i + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
