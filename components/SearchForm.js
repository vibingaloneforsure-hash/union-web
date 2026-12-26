'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SERVICES } from '../lib/supabase';

export default function SearchForm({
  q = '',
  city = '',
  cat = '',
  sort = 'top',
  lat = '',
  lng = '',
  showSort = false,
}) {
  const router = useRouter();
  const qRef = useRef(null);
  const cityRef = useRef(null);
  const [locating, setLocating] = useState(false);
  const [locErr, setLocErr] = useState('');

  function findNearMe() {
    setLocErr('');
    if (!navigator.geolocation) {
      setLocErr('Location is not supported by this browser. Enter your city instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocating(false);
        const params = new URLSearchParams();
        const qVal = qRef.current?.value?.trim() || q;
        const cityVal = cityRef.current?.value?.trim() || city;
        if (qVal) params.set('q', qVal);
        if (cityVal) params.set('city', cityVal);
        if (cat) params.set('cat', cat);
        params.set('lat', pos.coords.latitude.toFixed(5));
        params.set('lng', pos.coords.longitude.toFixed(5));
        params.set('sort', 'nearest');
        router.push('/search?' + params.toString());
      },
      () => {
        setLocating(false);
        setLocErr('Could not access location. Allow location permission or type your city.');
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  }

  return (
    <div className="search-wrap">
      <form className={'search' + (showSort ? ' with-sort' : '')} action="/search">
        <input
          ref={qRef}
          name="q"
          list="union-services-list"
          aria-label="What do you need?"
          placeholder="e.g. electrician, plumber, electrical shop"
          defaultValue={q}
        />
        <datalist id="union-services-list">
          {SERVICES.map(s => (
            <option key={s.slug} value={s.name} />
          ))}
        </datalist>
        <input
          ref={cityRef}
          name="city"
          aria-label="City or area"
          placeholder="City or area"
          defaultValue={city}
        />
        {showSort && (
          <select name="sort" aria-label="Sort results" defaultValue={sort || 'top'}>
            <option value="top">Top rated</option>
            <option value="reviews">Most reviewed</option>
            <option value="nearest">Nearest</option>
            <option value="newest">Newest</option>
          </select>
        )}
        {cat && <input type="hidden" name="cat" value={cat} />}
        {lat && <input type="hidden" name="lat" value={lat} />}
        {lng && <input type="hidden" name="lng" value={lng} />}
        <button className="btn" type="submit">Search</button>
      </form>
      <div className="search-sub">
        <button type="button" className="link-btn" onClick={findNearMe} disabled={locating}>
          {locating ? 'Finding your location…' : 'Use my location (Near me)'}
        </button>
        {locErr && <span className="muted">{locErr}</span>}
      </div>
    </div>
  );
}
