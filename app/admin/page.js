'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Page, Guard } from '../../components/Auth';
import Stars from '../../components/Stars';
import { supabase, CATS, SERVICES } from '../../lib/supabase';
import { isMissingColumnError, isSafeHttpUrl, parseCoord } from '../../lib/directory';

function buildPayload(formData) {
  const raw = Object.fromEntries(formData);
  const core = {
    name: raw.name?.trim() || '',
    category: raw.category,
    phone: raw.phone?.trim() || '',
    address: raw.address?.trim() || '',
    city: raw.city?.trim() || '',
    about: raw.about?.trim() || '',
  };
  const extended = { ...core };
  if (raw.service_tag?.trim()) extended.service_tag = raw.service_tag.trim();
  if (raw.google_maps_url?.trim() && isSafeHttpUrl(raw.google_maps_url)) {
    extended.google_maps_url = raw.google_maps_url.trim();
  }
  if (raw.google_place_id?.trim()) extended.google_place_id = raw.google_place_id.trim();
  const lat = parseCoord(raw.latitude, -90, 90);
  const lng = parseCoord(raw.longitude, -180, 180);
  if (lat !== null && lng !== null) {
    extended.latitude = lat;
    extended.longitude = lng;
  }
  return { core, extended };
}

function Panel() {
  const [list, set] = useState([]);
  const [enq, setEnq] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    supabase.from('businesses').select('*').order('created_at', { ascending: false }).then(r => set(r.data || []));
    supabase.from('enquiries').select('*, businesses(name)').order('created_at', { ascending: false }).limit(50).then(r => setEnq(r.data || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function mark(business, new_status) {
    const { error } = await supabase.rpc('admin_set_status', { business, new_status });
    setMsg(error ? 'Could not change the status.' : '');
    load();
  }

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    setMsg('');
    const { core, extended } = buildPayload(new FormData(form));
    let res = await supabase.from('businesses').insert(extended).select('id').single();
    if (res.error && isMissingColumnError(res.error)) {
      res = await supabase.from('businesses').insert(core).select('id').single();
    }
    if (res.error) {
      setBusy(false);
      return setMsg('Could not add: ' + res.error.message);
    }
    const r = await supabase.rpc('admin_set_status', { business: res.data.id, new_status: 'approved' });
    setBusy(false);
    form.reset();
    load();
    setMsg(r.error ? 'Added, but not approved yet. Press Approve below.' : 'Business added. It is live now.');
  }

  return (
    <Page title="Admin panel" wide>
      <form className="card" onSubmit={add}>
        <h3>Add a business</h3>
        <label>Name<input name="name" required minLength={2} maxLength={100} /></label>
        <label>Category<select name="category" required>{CATS.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>
          Specific service <span className="muted">(optional, e.g. Electrician)</span>
          <input name="service_tag" list="admin-services" maxLength={60} placeholder="e.g. Electrician, Electrical Shop" />
          <datalist id="admin-services">
            {SERVICES.map(s => <option key={s.slug} value={s.name} />)}
          </datalist>
        </label>
        <label>Phone<input name="phone" required inputMode="tel" pattern="[0-9 +]{10,15}" title="10 to 15 digits" /></label>
        <label>Address<input name="address" required maxLength={300} /></label>
        <label>City<input name="city" required maxLength={60} /></label>
        <label>
          Google Maps link <span className="muted">(optional)</span>
          <input name="google_maps_url" type="url" maxLength={500} placeholder="https://maps.google.com/..." />
        </label>
        <label>
          Google Place ID <span className="muted">(optional)</span>
          <input name="google_place_id" maxLength={120} placeholder="ChIJ..." />
        </label>
        <div className="two-col">
          <label>Latitude <span className="muted">(optional)</span><input name="latitude" inputMode="decimal" placeholder="18.5204" /></label>
          <label>Longitude <span className="muted">(optional)</span><input name="longitude" inputMode="decimal" placeholder="73.8567" /></label>
        </div>
        <label>About<textarea name="about" rows={3} maxLength={1000} /></label>
        <button className="btn" disabled={busy}>Add business</button>
      </form>

      {msg && <p className="note" role="status">{msg}</p>}

      <h3>All businesses</h3>
      <div className="grid">
        {list.map(b => (
          <div key={b.id} className="card">
            <div className="badges">
              <span className="tag">{b.status}</span>
              {b.service_tag && <span className="tag soft">{b.service_tag}</span>}
            </div>
            <h3>{b.name}</h3>
            <Stars rating={b.rating_avg} count={b.review_count} compact />
            <p className="muted">{b.category} · {b.city} · {b.phone}</p>
            <p>{b.address}</p>
            <p>{b.about}</p>
            <div className="row">
              <button className="btn" onClick={() => mark(b.id, 'approved')}>Approve</button>
              <button className="btn o" onClick={() => mark(b.id, 'rejected')}>Hide</button>
              {b.status === 'approved' && <Link className="btn ghost" href={'/business/' + b.id}>View</Link>}
            </div>
          </div>
        ))}
      </div>
      {!list.length && <p className="card">No businesses yet.</p>}

      <h3>Enquiries</h3>
      {enq.length ? (
        enq.map(e => (
          <div key={e.id} className="card">
            <b>For {e.businesses?.name}</b>
            <p>{e.name} · {e.phone}</p>
            <p>{e.message}</p>
          </div>
        ))
      ) : (
        <p className="card">No enquiries yet.</p>
      )}
    </Page>
  );
}

export default function Admin() {
  return <Guard need="admin">{() => <Panel />}</Guard>;
}
