import Link from 'next/link';
import SearchForm from '../components/SearchForm';
import Latest from '../components/Latest';
import { CATS, SERVICES } from '../lib/supabase';

export const dynamic = 'force-dynamic';

const hindi = {
  'Food & Restaurants': 'खाना-पीना',
  'Home Services': 'घर की सेवाएँ',
  'Health': 'सेहत',
  'Education': 'पढ़ाई',
  'Shops': 'दुकानें',
  'Beauty & Salon': 'सौंदर्य',
  'Professional Services': 'पेशेवर सेवाएँ',
  'Other': 'और भी',
};

export default function Home() {
  const quickServices = SERVICES.slice(0, 8);

  return (
    <>
      <section className="hero">
        <div className="w">
          <div className="hindi">नमस्ते</div>
          <h1>Apna mohalla,<br />one search away</h1>
          <p>
            Find top-rated electricians, electrical shops, plumbers, and local businesses near you — with reviews and Google Maps directions.
          </p>
          <SearchForm />
          <div className="chips" aria-label="Popular searches">
            {quickServices.map(s => (
              <Link key={s.slug} className="chip" href={'/search?q=' + encodeURIComponent(s.name)}>
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="s">
        <div className="w stack">
          <div className="panel-head">
            <h2>What are you looking for?</h2>
            <Link className="btn o" href="/directory">Browse by city</Link>
          </div>
          <div className="boards">
            {CATS.map((c, i) => (
              <Link key={c} className={'board c' + (i % 6)} href={'/search?cat=' + encodeURIComponent(c)}>
                <strong>{c}</strong>
                <small>{hindi[c]}</small>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Latest />

      <section className="s">
        <div className="w">
          <div className="band">
            <div>
              <h2>Own a shop?</h2>
              <p>List your business with your Google Maps link and start collecting customer reviews.</p>
            </div>
            <Link className="btn" href="/contact">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
