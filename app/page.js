import Link from 'next/link';
import SearchForm from '../components/SearchForm';
import Latest from '../components/Latest';
import { CATS } from '../lib/supabase';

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
  return <>
    <section className="hero"><div className="w">
      <div className="hindi">नमस्ते</div>
      <h1>Apna mohalla,<br />one search away</h1>
      <p>Find shops and services near you. Search, call, or send an enquiry.</p>
      <SearchForm />
    </div></section>

    <section className="s"><div className="w stack">
      <h2>What are you looking for?</h2>
      <div className="boards">
        {CATS.map((c, i) => <Link key={c} className={'board c' + (i % 6)} href={'/search?cat=' + encodeURIComponent(c)}>
          <strong>{c}</strong><small>{hindi[c]}</small>
        </Link>)}
      </div>
    </div></section>

    <Latest />

    <section className="s"><div className="w"><div className="band">
      <div><h2>Own a shop?</h2><p>Contact us and we will add your business for you.</p></div>
      <Link className="btn" href="/contact">Contact us</Link>
    </div></div></section>
  </>;
}
