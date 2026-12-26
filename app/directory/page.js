import Link from 'next/link';
import { Page } from '../../components/Auth';
import SearchForm from '../../components/SearchForm';
import { SERVICES, POPULAR_CITIES } from '../../lib/supabase';
import { slugify } from '../../lib/directory';

export const metadata = {
  title: 'Local Services & Google Maps Directory by City',
  description:
    'Browse top-rated electricians, electrical shops, plumbers, AC repair, clinics, and local shops across major Indian cities.',
  alternates: { canonical: '/directory' },
};

export default function DirectoryIndex() {
  return (
    <Page title="Browse services by city" wide>
      <p className="muted">
        Pick a service and city to see top-rated shops, customer reviews, and Google Maps directions.
      </p>
      <SearchForm showSort />
      <div className="grid dir-grid">
        {SERVICES.map(s => (
          <section key={s.slug} className="card">
            <h3>{s.name}</h3>
            <div className="muted">{s.hindi} · {s.cat}</div>
            <div className="chips left">
              {POPULAR_CITIES.slice(0, 6).map(city => (
                <Link key={city} className="chip small" href={`/directory/${s.slug}/${slugify(city)}`}>
                  {city}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}
