import Link from 'next/link';
export default function Plans() {
  return <div className="grid">
    <div className="card"><h3>Free</h3><div className="price">₹0</div><p>Business name, category, phone, address and one photo.</p><Link className="btn o" href="/list">List for free</Link></div>
    <div className="card sp"><h3>Paid</h3><div className="price">₹1,500<span className="muted"> / month</span></div><p>Everything in Free, plus more photos, higher placement marked &quot;Sponsored&quot;, and promotion in your city.</p><p className="muted">Coming soon.</p></div>
  </div>;
}
