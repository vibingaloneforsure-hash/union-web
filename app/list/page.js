'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Page, Guard } from '../../components/Auth';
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

export default function List() {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const { core, extended } = buildPayload(new FormData(e.target));
    let { error } = await supabase.from('businesses').insert(extended);
    if (error && isMissingColumnError(error)) {
      ({ error } = await supabase.from('businesses').insert(core));
    }
    setBusy(false);
    if (error) return setMsg(error.message.startsWith('Too many') ? error.message : 'Could not save. Check your details.');
    router.push('/dashboard');
  }

  return (
    <Guard need="business">
      {() => (
        <Page title="List your business">
          <form className="card" onSubmit={submit}>
            <label>Business name<input name="name" required minLength={2} maxLength={100} /></label>
            <label>Category<select name="category">{CATS.map(c => <option key={c}>{c}</option>)}</select></label>
            <label>
              Specific service (helps Google &amp; search find you)
              <input name="service_tag" list="list-services" maxLength={60} placeholder="e.g. Electrician, Electrical Shop, Plumber" />
              <datalist id="list-services">
                {SERVICES.map(s => <option key={s.slug} value={s.name} />)}
              </datalist>
            </label>
            <label>Phone<input name="phone" required inputMode="tel" pattern="[0-9 +]{10,15}" /></label>
            <label>Address<input name="address" required maxLength={300} /></label>
            <label>City<input name="city" required maxLength={60} /></label>
            <label>
              Google Maps link <span className="muted">(optional)</span>
              <input name="google_maps_url" type="url" maxLength={500} placeholder="https://maps.google.com/..." />
            </label>
            <div className="two-col">
              <label>
                Latitude <span className="muted">(optional)</span>
                <input name="latitude" inputMode="decimal" placeholder="e.g. 19.0760" />
              </label>
              <label>
                Longitude <span className="muted">(optional)</span>
                <input name="longitude" inputMode="decimal" placeholder="e.g. 72.8777" />
              </label>
            </div>
            <label>What you do<textarea name="about" rows={3} maxLength={1000} /></label>
            <button className="btn" disabled={busy}>Send for approval</button>
            {msg && <p className="note" role="status">{msg}</p>}
          </form>
        </Page>
      )}
    </Guard>
  );
}
