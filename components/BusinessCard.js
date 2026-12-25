import Link from 'next/link';
import { CATS } from '../lib/supabase';

export default function BusinessCard({ b }) {
  const colour = Math.max(CATS.indexOf(b.category), 0) % 6;
  return <article className={'card shop' + (b.paid ? ' sp' : '')}>
    <div className={'board c' + colour}><strong>{b.name}</strong></div>
    <div className="body">
      {b.paid && <span className="tag">Sponsored</span>}
      <div className="muted">{b.category} · {b.city}</div>
      <Link className="btn o" href={'/business?id=' + b.id}>View details</Link>
    </div>
  </article>;
}
