import { fetchGooglePlaces, fetchGeoapifyPlaces, cleanFilter } from '../../../lib/directory';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = request.nextUrl;
  const q = cleanFilter(searchParams.get('q') || '').slice(0, 100);
  const city = cleanFilter(searchParams.get('city') || '').slice(0, 60);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const limitRaw = Number(searchParams.get('limit'));
  const limit = Number.isFinite(limitRaw) ? Math.min(40, Math.max(1, limitRaw)) : 20;
  const sortRaw = searchParams.get('sort') || 'top';
  const sort = ['top', 'reviews', 'nearest'].includes(sortRaw) ? sortRaw : 'top';

  const hasGoogle = Boolean(process.env.GOOGLE_MAPS_API_KEY);
  const hasGeoapify = Boolean(process.env.GEOAPIFY_API_KEY);

  if (!q && !city) {
    return Response.json({
      configured: hasGoogle || hasGeoapify,
      source: hasGoogle ? 'google' : hasGeoapify ? 'geoapify' : null,
      places: [],
      error: null,
    });
  }

  const result = hasGoogle
    ? await fetchGooglePlaces({ q, city, lat, lng, sort })
    : hasGeoapify
      ? await fetchGeoapifyPlaces({ q, city, lat, lng, sort, limit })
      : { configured: false, source: null, places: [], error: null };

  return Response.json(result, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
