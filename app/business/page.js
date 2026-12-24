'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Page, useAuth } from '../../components/Auth';
import { supabase } from '../../lib/supabase';

function Profile() {
  const id = useSearchParams().get('id');
  const { role } = useAuth();
  const [b, set] = useState(undefined);
  const [msg, setMsg] = useState('');
  useEffect(() => { supabase.from('businesses').select('*').eq('id', id).maybeSingle().then(r => set(r.data)); }, [id]);
  async function send(e) {
    e.preventDefault(); const form = e.target;
    const v = Object.fromEntries(new FormData(form));
    const { error } = await supabase.from('enquiries').insert({ ...v, business_id: id });
    if (error) return setMsg(error.message.startsWith('Too many') ? error.message : 'Could not send. Check your details.');
    form.reset(); setMsg('Enquiry sent.');
  }
  if (b === undefined) return <Page title="Loading..." />;
  if (!b) return <Page title="Business not found"><Link href="/search">Back to search</Link></Page>;
  return <Page title={b.name}>
    <div className={'card' + (b.paid ? ' sp' : '')}>{b.paid && <span className="tag">Sponsored</span>}
      <div className="muted">{b.category} · {b.city}</div><p>{b.about}</p><p><b>Phone:</b> {b.phone}</p><p><b>Address:</b> {b.address}</p></div>
    {role === 'client' ? <form className="card" onSubmit={send}><h3>Send an enquiry</h3>
      <label>Your name<input name="name" required maxLength={100} /></label>
      <label>Your phone<input name="phone" required inputMode="tel" pattern="[0-9 +]{10,15}" /></label>
      <label>Message<textarea name="message" rows={3} required maxLength={1000} /></label>
      <button className="btn">Send enquiry</button>{msg && <p className="note" role="status">{msg}</p>}</form>
      : <p className="note">Sign in as a client to send an enquiry. <Link href="/login">Sign in</Link></p>}
  </Page>;
}
export default function Business() { return <Suspense><Profile /></Suspense>; }
