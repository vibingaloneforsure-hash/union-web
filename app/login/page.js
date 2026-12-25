'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Page } from '../../components/Auth';
import { supabase } from '../../lib/supabase';
export default function Login() {
  const router = useRouter();
  const [join, setJoin] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg('');
    const v = Object.fromEntries(new FormData(e.target));
    const { data, error } = join
      ? await supabase.auth.signUp({ ...v, options: { emailRedirectTo: location.origin + '/account' } })
      : await supabase.auth.signInWithPassword(v);
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data.session) router.push('/account'); else setMsg('Check your email and click the link to confirm your account.');
  }
  return <Page title={join ? 'Create account' : 'Sign in'}>
    <form className="card" onSubmit={submit}>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={8} autoComplete={join ? 'new-password' : 'current-password'} /></label>
      <button className="btn" disabled={busy}>{join ? 'Create account' : 'Sign in'}</button>
      {msg && <p className="note" role="status">{msg}</p>}
    </form>
    <button className="btn o" onClick={() => { setJoin(!join); setMsg(''); }}>{join ? 'I already have an account' : 'New here? Create account'}</button>
  </Page>;
}
