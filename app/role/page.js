'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Page, useAuth } from '../../components/Auth';
import { supabase } from '../../lib/supabase';
export default function Role() {
  const router = useRouter();
  const { loading, user, reload } = useAuth();
  const [msg, setMsg] = useState('');
  async function pick(role) {
    let { data, error } = await supabase.from('profiles').update({ role }).eq('id', user.id).select();
    if (!error && !data.length) ({ error } = await supabase.from('profiles').insert({ id: user.id, role }));
    if (error) return setMsg('Could not save your choice. Please try again.');
    await reload(); router.push(role === 'business' ? '/dashboard' : '/account');
  }
  if (loading) return <Page title="Loading..." />;
  if (!user) return <Page title="Please sign in first"><Link className="btn" href="/login">Sign in</Link></Page>;
  return <Page title="Who are you?" wide><div className="grid">
    <div className="card"><h3>I own a business</h3><p>List it and receive enquiries.</p><button className="btn" onClick={() => pick('business')}>Continue as business owner</button></div>
    <div className="card"><h3>I am a client</h3><p>Find businesses and send enquiries.</p><button className="btn" onClick={() => pick('client')}>Continue as client</button></div>
  </div>{msg && <p className="note">{msg}</p>}</Page>;
}
