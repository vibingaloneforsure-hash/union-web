import { fetchGooglePlaces, cleanFilter } from '../../../lib/directory';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = request.nextUrl;
  const q = cleanFilter(searchParams.get('q') || '').slice(0, 100);
  const city = cleanFilter(searchParams.get('city') || '').slice(0, 60);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const sortRaw = searchParams.get('sort') || 'top';
  const sort = ['top', 'reviews', 'nearest'].includes(sortRaw) ? sortRaw : 'top';

  if (!q && !city) {
    return Response.json({ configured: Boolean(process.env.GOOGLE_MAPS_API_KEY), places: [], error: null });
  }

  const result = await fetchGooglePlaces({ q, city, lat, lng, sort });
  return Response.json(result, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
