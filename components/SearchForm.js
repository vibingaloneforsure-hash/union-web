export default function SearchForm({ q = '', city = '', cat = '' }) {
  return <form className="search" action="/search">
    <input name="q" aria-label="What do you need?" placeholder="What do you need? e.g. plumber" defaultValue={q} />
    <input name="city" aria-label="City" placeholder="City" defaultValue={city} />
    {cat && <input type="hidden" name="cat" value={cat} />}
    <button className="btn">Search</button>
  </form>;
}
