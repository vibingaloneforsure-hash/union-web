import { permanentRedirect, redirect } from 'next/navigation';

export default async function BusinessRedirect({ searchParams }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.id) ? sp.id[0] : sp.id;
  if (raw) {
    permanentRedirect('/business/' + encodeURIComponent(raw));
  }
  redirect('/search');
}
