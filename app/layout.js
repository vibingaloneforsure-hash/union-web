import './globals.css';
import Link from 'next/link';
import { AuthProvider, Header } from '../components/Auth';

export const metadata = { title: 'Union | Find local businesses', description: 'Find local shops and services near you.' };
export const viewport = { width: 'device-width', initialScale: 1 };

const links = [['about', 'About'], ['help', 'Help'], ['contact', 'Contact'], ['privacy', 'Privacy'], ['terms', 'Terms'], ['refunds', 'Refunds']];

export default function Layout({ children }) {
  return (
    <html lang="en"><body><AuthProvider>
      <div className="toran" />
      <Header />
      <main>{children}</main>
      <footer><div className="w stack">
        <div><span className="logo">Union</span><p>Your neighbourhood, one search away.</p></div>
        <div className="row">{links.map(([p, t]) => <Link key={p} href={'/' + p}>{t}</Link>)}</div>
        <small>© {new Date().getFullYear()} Union</small>
      </div></footer>
    </AuthProvider></body></html>
  );
}
