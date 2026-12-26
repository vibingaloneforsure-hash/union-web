import './globals.css';
import Link from 'next/link';
import { AuthProvider, Header } from '../components/Auth';
import JsonLd from '../components/JsonLd';
import { getSiteUrl } from '../lib/directory';

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Union | Find Top-Rated Local Shops & Services Near You',
    template: '%s | Union',
  },
  description:
    'Find the best electricians, electrical shops, plumbers, clinics, and local businesses near you. Compare customer reviews, ratings, directions, and Google Maps listings.',
  openGraph: {
    type: 'website',
    siteName: 'Union',
    title: 'Union | Find Top-Rated Local Shops & Services Near You',
    description:
      'Compare local shops and services with ratings, reviews, and Google Maps directions.',
    url: siteUrl,
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport = { width: 'device-width', initialScale: 1 };

const links = [
  ['directory', 'Directory'],
  ['about', 'About'],
  ['help', 'Help'],
  ['contact', 'Contact'],
  ['privacy', 'Privacy'],
  ['terms', 'Terms'],
  ['refunds', 'Refunds'],
];

export default function Layout({ children }) {
  const siteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Union',
    url: siteUrl,
    description: 'Local business and Google Maps directory with reviews and top-rated rankings.',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en">
      <body>
        <JsonLd data={siteSchema} />
        <AuthProvider>
          <div className="toran" />
          <Header />
          <main>{children}</main>
          <footer>
            <div className="w stack">
              <div>
                <span className="logo">Union</span>
                <p>Your neighbourhood, one search away.</p>
              </div>
              <div className="row">
                {links.map(([p, t]) => (
                  <Link key={p} href={'/' + p}>{t}</Link>
                ))}
              </div>
              <small>© {new Date().getFullYear()} Union</small>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
