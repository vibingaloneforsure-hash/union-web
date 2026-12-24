'use client';
import { useEffect, useState, useCallback } from 'react';
import { Page, Guard } from '../../components/Auth';
import { supabase } from '../../lib/supabase';
function Panel() {
  const [list, set] = useState([]), [msg, setMsg] = useState('');
  const load = useCallback(() => supabase.from('businesses').select('*').order('created_at', { ascending: false }).then(r => set(r.data || [])), []);
  useEffect(() => { load(); }, [load]);
  async function mark(business, new_status) {
    const { error } = await supabase.rpc('admin_set_status', { business, new_status });
    setMsg(error ? 'Could not change the status.' : ''); load();
  }
  return <Page title="Admin panel" wide>{msg && <p className="note">{msg}</p>}
    <div className="grid">{list.map(b => <div key={b.id} className="card"><span className="tag">{b.status}</span><h3>{b.name}</h3>
      <p className="muted">{b.category} · {b.city} · {b.phone}</p><p>{b.address}</p><p>{b.about}</p>
      <div className="row"><button className="btn" onClick={() => mark(b.id, 'approved')}>Approve</button><button className="btn o" onClick={() => mark(b.id, 'rejected')}>Reject</button></div></div>)}</div>
    {!list.length && <p className="card">No listings yet.</p>}
  </Page>;
}
export default function Admin() { return <Guard need="admin">{() => <Panel />}</Guard>; }
