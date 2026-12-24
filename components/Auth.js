'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [s, set] = useState({ loading: true, user: null, role: null, admin: false });
  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) return set({ loading: false, user: null, role: null, admin: false });
    const [p, a] = await Promise.all([
      supabase.from('profiles').select('role').eq('id', user.id).maybeSingle(),
      supabase.rpc('is_admin'),
    ]);
    set({ loading: false, user, role: p.data?.role ?? null, admin: a.data === true });
  }, []);
  useEffect(() => {
    load();
    // setTimeout avoids calling Supabase from inside its own auth callback
    const { data } = supabase.auth.onAuthStateChange(() => setTimeout(load, 0));
    return () => data.subscription.unsubscribe();
  }, [load]);
  return <Ctx.Provider value={{ ...s, reload: load }}>{children}</Ctx.Provider>;
}

export function Header() {
  const { user, role, admin } = useAuth();
  return (
    <header><div className="w">
      <Link className="logo" href="/">Union<b>.</b></Link>
      <nav>
        <Link href="/search">Search</Link>
        {role === 'client' ? <Link href="/account">My account</Link> : <Link href="/list">List your business</Link>}
        {role === 'business' && <Link href="/dashboard">Dashboard</Link>}
        {admin && <Link href="/admin">Admin</Link>}
        <Link href="/pricing">Pricing</Link>
        <Link href="/help">Help</Link>
      </nav>
      <div className="end">
        {user ? <><Link className="btn o" href="/role">Switch role</Link>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button></>
          : <Link className="btn" href="/login">Sign in</Link>}
      </div>
    </div></header>
  );
}

export function Page({ title, children, wide }) {
  return <section className="s"><div className={'w stack' + (wide ? '' : ' narrow')}><h2>{title}</h2>{children}</div></section>;
}

// Shows the page only to the right kind of user. The database rules are the real protection.
export function Guard({ need, children }) {
  const a = useAuth();
  if (a.loading) return <Page title="Loading..." />;
  if (!a.user) return <Page title="Please sign in first"><Link className="btn" href="/login">Sign in</Link></Page>;
  if (need === 'admin' ? !a.admin : a.role !== need)
    return <Page title="Not available">{need === 'admin' ? <p>Only an admin can open this page.</p> : <Link className="btn" href="/role">Choose your role</Link>}</Page>;
  return children(a);
}
