'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import SearchForm from '../../components/SearchForm';
import { Page } from '../../components/Auth';
import { supabase } from '../../lib/supabase';

function Results() {
  const p = useSearchParams();
  const q = p.get('q') || '', city = p.get('city') || '', cat = p.get('cat') || '';
  const [res, set] = useState(null);
  useEffect(() => {
    set(null);
    const clean = s => s.replace(/[,()%*\\_"]/g, ' ').trim();
    let r = supabase.from('businesses').select('id,name,category,city,paid').eq('status', 'approved');
    if (clean(q)) r = r.or(['name', 'category', 'about'].map(f => `${f}.ilike.%${clean(q)}%`).join(','));
    if (clean(city)) r = r.ilike('city', `%${clean(city)}%`);
    if (cat) r = r.eq('category', cat);
    r.order('paid', { ascending: false }).order('created_at', { ascending: false }).limit(50).then(set);
  }, [q, city, cat]);
  return <Page title="Search results" wide>
    <SearchForm key={p.toString()} q={q} city={city} cat={cat} />
    {cat && <p>Category: <b>{cat}</b> · <Link href="/search">Show all</Link></p>}
    {!res ? <p>Loading...</p> : res.error ? <p className="note">Could not load results. Please try again.</p>
      : !res.data.length ? <p className="card">No businesses match yet.</p>
      : <div className="grid">{res.data.map(b => <article key={b.id} className={'card' + (b.paid ? ' sp' : '')}>
          {b.paid && <span className="tag">Sponsored</span>}<h3>{b.name}</h3><div className="muted">{b.category} · {b.city}</div>
          <Link className="btn o" href={'/business?id=' + b.id}>View profile</Link></article>)}</div>}
  </Page>;
}
export default function Search() { return <Suspense><Results /></Suspense>; }
