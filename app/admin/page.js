'use client';
import { useEffect, useState, useCallback } from 'react';
import { Page, Guard } from '../../components/Auth';
import { supabase, CATS } from '../../lib/supabase';

function Panel() {
  const [list, set] = useState([]), [enq, setEnq] = useState([]), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    supabase.from('businesses').select('*').order('created_at', { ascending: false }).then(r => set(r.data || []));
    supabase.from('enquiries').select('*, businesses(name)').order('created_at', { ascending: false }).limit(50).then(r => setEnq(r.data || []));
  }, []);
  useEffect(() => { load(); }, [load]);

  async function mark(business, new_status) {
    const { error } = await supabase.rpc('admin_set_status', { business, new_status });
    setMsg(error ? 'Could not change the status.' : ''); load();
  }
  async function add(e) {
    e.preventDefault(); const form = e.target; setBusy(true); setMsg('');
    const v = Object.fromEntries(new FormData(form));
    const { data, error } = await supabase.from('businesses').insert(v).select('id').single();
    if (error) { setBusy(false); return setMsg('Could not add: ' + error.message); }
    const r = await supabase.rpc('admin_set_status', { business: data.id, new_status: 'approved' });
    setBusy(false); form.reset(); load();
    setMsg(r.error ? 'Added, but not approved yet. Press Approve below.' : 'Business added. It is live now.');
  }

  return <Page title="Admin panel" wide>
    <form className="card" onSubmit={add}><h3>Add a business</h3>
      <label>Name<input name="name" required minLength={2} maxLength={100} /></label>
      <label>Category<select name="category" required>{CATS.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Phone<input name="phone" required inputMode="tel" pattern="[0-9 +]{10,15}" title="10 to 15 digits" /></label>
      <label>Address<input name="address" required maxLength={300} /></label>
      <label>City<input name="city" required maxLength={60} /></label>
      <label>About<textarea name="about" rows={3} maxLength={1000} /></label>
      <button className="btn" disabled={busy}>Add business</button>
    </form>
    {msg && <p className="note" role="status">{msg}</p>}
    <h3>All businesses</h3>
    <div className="grid">{list.map(b => <div key={b.id} className="card"><span className="tag">{b.status}</span><h3>{b.name}</h3>
      <p className="muted">{b.category} · {b.city} · {b.phone}</p><p>{b.address}</p><p>{b.about}</p>
      <div className="row"><button className="btn" onClick={() => mark(b.id, 'approved')}>Approve</button><button className="btn o" onClick={() => mark(b.id, 'rejected')}>Hide</button></div></div>)}</div>
    {!list.length && <p className="card">No businesses yet.</p>}
    <h3>Enquiries</h3>
    {enq.length ? enq.map(e => <div key={e.id} className="card"><b>For {e.businesses?.name}</b><p>{e.name} · {e.phone}</p><p>{e.message}</p></div>) : <p className="card">No enquiries yet.</p>}
  </Page>;
}
export default function Admin() { return <Guard need="admin">{() => <Panel />}</Guard>; }
