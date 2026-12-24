import './globals.css';
import Link from 'next/link';
import { AuthProvider, Header } from '../components/Auth';
export const metadata = { title: 'Union business directory', description: 'Find local businesses near you.' };
export default function Layout({ children }) {
  return (
    <html lang="en"><body><AuthProvider>
      <Header />
      <main>{children}</main>
      <footer><div className="w"><div className="row">
        {['about','help','contact','privacy','terms','refunds'].map(p => <Link key={p} href={'/' + p}>{p[0].toUpperCase() + p.slice(1)}</Link>)}
      </div></div></footer>
    </AuthProvider></body></html>
  );
}
