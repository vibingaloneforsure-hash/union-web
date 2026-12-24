'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Page, Guard } from '../../components/Auth';
import { supabase, CATS } from '../../lib/supabase';
export default function List() {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  async function submit(e) {
    e.preventDefault();
    const { error } = await supabase.from('businesses').insert(Object.fromEntries(new FormData(e.target)));
    if (error) return setMsg(error.message.startsWith('Too many') ? error.message : 'Could not save. Check your details.');
    router.push('/dashboard');
  }
  return <Guard need="business">{() => <Page title="List your business"><form className="card" onSubmit={submit}>
    <label>Business name<input name="name" required minLength={2} maxLength={100} /></label>
    <label>Category<select name="category">{CATS.map(c => <option key={c}>{c}</option>)}</select></label>
    <label>Phone<input name="phone" required inputMode="tel" pattern="[0-9 +]{10,15}" /></label>
    <label>Address<input name="address" required maxLength={300} /></label>
    <label>City<input name="city" required maxLength={60} /></label>
    <label>What you do<textarea name="about" rows={3} maxLength={1000} /></label>
    <button className="btn">Send for approval</button>{msg && <p className="note">{msg}</p>}
  </form></Page>}</Guard>;
}
