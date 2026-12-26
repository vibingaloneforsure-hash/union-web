'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [s, set] = useState({ loading: true, user: null, admin: false });
  const load = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    if (!user) return set({ loading: false, user: null, admin: false });
    const a = await supabase.rpc('is_admin');
    set({ loading: false, user, admin: a.data === true });
  }, []);
  useEffect(() => {
    load();
    // setTimeout avoids calling Supabase from inside its own auth callback
    const { data } = supabase.auth.onAuthStateChange(() => setTimeout(load, 0));
    return () => data.subscription.unsubscribe();
  }, [load]);
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}

export function Header() {
  const { user, admin } = useAuth();
  return (
    <header><div className="w">
      <Link className="logo" href="/">Union<b>.</b></Link>
      <nav>
        <Link href="/search">Search</Link>
        <Link href="/directory">Directory</Link>
        {user && <Link href="/account">My enquiries</Link>}
        {admin && <Link href="/admin">Admin</Link>}
        <Link href="/contact">Add your shop</Link>
        <Link href="/help">Help</Link>
      </nav>
      <div className="end">
        {user ? <button className="btn o" onClick={() => supabase.auth.signOut()}>Sign out</button>
          : <Link className="btn" href="/login">Sign in</Link>}
      </div>
    </div></header>
  );
}

export function Page({ title, children, wide }) {
  return <section className="s"><div className={'w stack' + (wide ? '' : ' narrow')}><h2>{title}</h2>{children}</div></section>;
}

// Shows the page only to signed-in users. The database rules are the real protection.
export function Guard({ need, children }) {
  const a = useAuth();
  if (a.loading) return <Page title="Loading..." />;
  if (!a.user) return <Page title="Please sign in first"><Link className="btn" href="/login">Sign in</Link></Page>;
  if (need === 'admin' && !a.admin) return <Page title="Not available"><p>Only an admin can open this page.</p></Page>;
  return children(a);
}
