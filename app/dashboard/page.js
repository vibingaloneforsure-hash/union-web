'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Page, Guard } from '../../components/Auth';
import Stars from '../../components/Stars';
import { supabase } from '../../lib/supabase';

function Board({ user }) {
  const [biz, setBiz] = useState([]);
  const [enq, setEnq] = useState([]);

  useEffect(() => {
    supabase.from('businesses').select('*').eq('owner', user.id).then(r => setBiz(r.data || []));
    supabase
      .from('enquiries')
      .select('*, businesses!inner(name, owner)')
      .eq('businesses.owner', user.id)
      .order('created_at', { ascending: false })
      .then(r => setEnq(r.data || []));
  }, [user.id]);

  return (
    <Page title="Business dashboard" wide>
      <div className="grid">
        {biz.map(b => (
          <div key={b.id} className="card">
            <span className="tag">{b.status}</span>
            <h3>{b.name}</h3>
            <Stars rating={b.rating_avg} count={b.review_count} compact />
            <p>Plan: {b.paid ? 'Paid' : 'Free'}</p>
            {b.status === 'approved' && (
              <Link className="btn o" href={'/business/' + b.id}>View live page</Link>
            )}
          </div>
        ))}
      </div>
      <div className="row"><Link className="btn" href="/list">Add a business</Link></div>
      <h3>Enquiries</h3>
      {enq.length ? (
        enq.map(e => (
          <div key={e.id} className="card">
            <b>{e.name} · {e.phone}</b>
            <p>{e.message}</p>
            <span className="muted">For {e.businesses.name}</span>
          </div>
        ))
      ) : (
        <p className="card">No enquiries yet.</p>
      )}
    </Page>
  );
}

export default function Dashboard() {
  return <Guard need="business">{a => <Board user={a.user} />}</Guard>;
}
