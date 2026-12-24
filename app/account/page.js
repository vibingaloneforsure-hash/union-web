'use client';
import { useEffect, useState } from 'react';
import { Page, Guard } from '../../components/Auth';
import SearchForm from '../../components/SearchForm';
import { supabase } from '../../lib/supabase';
function Mine({ user }) {
  const [enq, set] = useState([]);
  useEffect(() => { supabase.from('enquiries').select('*, businesses(name)').eq('from_user', user.id).order('created_at', { ascending: false }).then(r => set(r.data || [])); }, [user.id]);
  return <Page title="My account"><SearchForm /><h3>My enquiries</h3>
    {enq.length ? enq.map(e => <div key={e.id} className="card"><b>{e.businesses?.name ?? 'Business no longer listed'}</b><p>{e.message}</p></div>) : <p className="card">No enquiries sent yet.</p>}
  </Page>;
}
export default function Account() { return <Guard need="client">{a => <Mine user={a.user} />}</Guard>; }
