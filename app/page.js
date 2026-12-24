import Link from 'next/link';
import SearchForm from '../components/SearchForm';
import Plans from '../components/Plans';
import { CATS } from '../lib/supabase';
export default function Home() {
  return <>
    <section className="hero"><div className="w">
      <span className="pill">Local business directory</span>
      <h1>Find a <em>local business</em><br />near you</h1>
      <p className="muted">Search by service and city. Business owners can list for free.</p>
      <SearchForm />
      <div className="row" style={{ justifyContent: 'center' }}>{CATS.slice(0, 6).map(c => <Link key={c} className="btn o" href={{ pathname: '/search', query: { cat: c } }}>{c}</Link>)}</div>
    </div></section>
    <section className="s"><div className="w stack"><h2>Plans</h2><Plans /></div></section>
  </>;
}
