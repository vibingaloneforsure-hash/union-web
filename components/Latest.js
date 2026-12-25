'use client';
import { useEffect, useState } from 'react';
import BusinessCard from './BusinessCard';
import { supabase } from '../lib/supabase';

export default function Latest() {
  const [list, set] = useState([]);
  useEffect(() => {
    supabase.from('businesses').select('id,name,category,city,paid').eq('status', 'approved')
      .order('paid', { ascending: false }).order('created_at', { ascending: false }).limit(6)
      .then(r => set(r.data || []));
  }, []);
  if (!list.length) return null;
  return <section className="s"><div className="w stack">
    <h2>Shops on Union</h2>
    <div className="grid">{list.map(b => <BusinessCard key={b.id} b={b} />)}</div>
  </div></section>;
}
