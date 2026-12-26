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

  // One-click Geoapify/OpenStreetMap importer state
  const [impQ, setImpQ] = useState('Electrician');
  const [impCity, setImpCity] = useState('');
  const [impBusy, setImpBusy] = useState(false);
  const [impMsg, setImpMsg] = useState('');
  const [impResults, setImpResults] = useState([]);
  const [impSource, setImpSource] = useState(null);
  const [selected, setSelected] = useState({});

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

  function isAlreadyListed(p) {
    const normName = (p.name || '').trim().toLowerCase();
    const normCity = (p.city || impCity || '').trim().toLowerCase();
    return list.some(
      b => (b.name || '').trim().toLowerCase() === normName && (b.city || '').trim().toLowerCase() === normCity
    );
  }

  async function findToImport(e) {
    e.preventDefault();
    if (!impCity.trim()) return setImpMsg('Enter a city name first.');
    setImpBusy(true);
    setImpMsg('');
    setImpResults([]);
    setSelected({});
    try {
      const params = new URLSearchParams({ q: impQ.trim(), city: impCity.trim(), limit: '25' });
      const res = await fetch('/api/places?' + params.toString());
      const data = await res.json();
      setImpSource(data.source || null);
      if (!data.configured) {
        setImpMsg('Add GEOAPIFY_API_KEY to your .env.local (and Vercel env vars), then restart the server.');
      } else if (data.error) {
        setImpMsg(data.error);
      } else if (data.source === 'google') {
        setImpMsg('Google Places is active. To bulk-import listings legally into Supabase, use GEOAPIFY_API_KEY (OpenStreetMap open data).');
      } else {
        const places = Array.isArray(data.places) ? data.places : [];
        setImpResults(places);
        const auto = {};
        places.forEach(p => {
          if (!isAlreadyListed(p)) auto[p.id] = true;
        });
        setSelected(auto);
        setImpMsg(places.length ? `Found ${places.length} shops. Uncheck any you do not want, then click Import selected.` : 'No shops found for that search.');
      }
    } catch {
      setImpMsg('Could not search right now. Please try again.');
    }
    setImpBusy(false);
  }

  async function importSelected() {
    const chosen = impResults.filter(p => selected[p.id] && !isAlreadyListed(p));
    if (!chosen.length) return setImpMsg('Select at least one new shop to import.');
    setImpBusy(true);
    setImpMsg('');
    let ok = 0;
    let failed = 0;

    for (const p of chosen) {
      const core = {
        name: String(p.name || '').slice(0, 100),
        category: CATS.includes(p.union_category) ? p.union_category : 'Shops',
        phone: (p.phone || '0000000000').replace(/[^0-9 +]/g, '').slice(0, 15) || '0000000000',
        address: String(p.address || impCity).slice(0, 300),
        city: String(p.city || impCity).slice(0, 60),
        about: `${p.service_tag || impQ} in ${p.city || impCity}. Location data from OpenStreetMap contributors.`,
      };
      const extended = {
        ...core,
        service_tag: String(p.service_tag || impQ).slice(0, 60),
        google_maps_url: isSafeHttpUrl(p.google_maps_url) ? p.google_maps_url : null,
        latitude: p.latitude ?? null,
        longitude: p.longitude ?? null,
      };

      let res = await supabase.from('businesses').insert(extended).select('id').single();
      if (res.error && isMissingColumnError(res.error)) {
        res = await supabase.from('businesses').insert(core).select('id').single();
      }
      if (res.error) {
        failed++;
        continue;
      }
      await supabase.rpc('admin_set_status', { business: res.data.id, new_status: 'approved' });
      ok++;
    }

    setImpBusy(false);
    setSelected({});
    load();
    setImpMsg(`Imported ${ok} shop${ok === 1 ? '' : 's'} into Supabase${failed ? ` (${failed} failed)` : ''}. They are live now!`);
  }

  return (
    <Page title="Admin panel" wide>
      <section className="card stack">
        <div>
          <h3>Bulk import shops (OpenStreetMap / Geoapify)</h3>
          <p className="muted">
            Save real nearby shops directly into your Supabase directory in one click. Uses free OpenStreetMap data via Geoapify.
          </p>
        </div>
        <form className="two-col" onSubmit={findToImport}>
          <label>
            Service / shop type
            <input
              list="imp-services"
              value={impQ}
              onChange={e => setImpQ(e.target.value)}
              placeholder="e.g. Electrician, Electrical Shop, Plumber"
              required
            />
            <datalist id="imp-services">
              {SERVICES.map(s => <option key={s.slug} value={s.name} />)}
            </datalist>
          </label>
          <label>
            City
            <input
              value={impCity}
              onChange={e => setImpCity(e.target.value)}
              placeholder="e.g. Pune, Jaipur, Mumbai"
              required
            />
          </label>
          <div className="row" style={{ gridColumn: '1 / -1' }}>
            <button className="btn" disabled={impBusy}>{impBusy ? 'Searching…' : 'Find shops'}</button>
            {impResults.length > 0 && impSource === 'geoapify' && (
              <button type="button" className="btn o" disabled={impBusy} onClick={importSelected}>
                Import selected ({impResults.filter(p => selected[p.id] && !isAlreadyListed(p)).length})
              </button>
            )}
          </div>
        </form>
        {impMsg && <p className="note" role="status">{impMsg}</p>}
        {impResults.length > 0 && impSource === 'geoapify' && (
          <div className="stack" style={{ gap: 8 }}>
            {impResults.map(p => {
              const dup = isAlreadyListed(p);
              return (
                <label
                  key={p.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: 10,
                    border: '1px solid var(--line)',
                    borderRadius: 10,
                    fontWeight: 400,
                    opacity: dup ? 0.6 : 1,
                  }}
                >
                  <input
                    type="checkbox"
                    style={{ width: 'auto', marginTop: 4 }}
                    disabled={dup}
                    checked={!dup && Boolean(selected[p.id])}
                    onChange={e => setSelected(prev => ({ ...prev, [p.id]: e.target.checked }))}
                  />
                  <span>
                    <strong>{p.name}</strong> {dup && <span className="tag soft">Already added</span>}
                    <br />
                    <span className="muted" style={{ fontSize: 14 }}>
                      {p.address}
                      {p.phone ? ` · ${p.phone}` : ''}
                    </span>
                  </span>
                </label>
              );
            })}
            <small className="muted">Data © OpenStreetMap contributors · Powered by Geoapify.</small>
          </div>
        )}
      </section>

      <form className="card" onSubmit={add}>
        <h3>Add a business manually</h3>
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

      <h3>All businesses ({list.length})</h3>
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
