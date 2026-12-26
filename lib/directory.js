import { createClient } from '@supabase/supabase-js';
import { SERVICES, isSupabaseConfigured } from './supabase.js';

export const CORE_BIZ_COLS = 'id,name,category,city,about,phone,address,paid,status,created_at';
export const FULL_BIZ_COLS =
  'id,name,category,city,about,phone,address,paid,status,created_at,service_tag,google_maps_url,google_place_id,latitude,longitude,rating_avg,review_count,updated_at';

export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
  return raw.replace(/\/+$/, '');
}

export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function unslugify(slug = '') {
  return decodeURIComponent(String(slug))
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, c => c.toUpperCase());
}

export function findServiceBySlug(slug = '') {
  const norm = slugify(slug);
  return SERVICES.find(s => s.slug === norm || slugify(s.name) === norm) || null;
}

export function cleanFilter(value = '') {
  return String(value).replace(/[,()%*\\_"]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseCoord(value, min, max) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

/**
 * Weighted (Bayesian) rating score so a shop with 4.8★ and 40 reviews
 * outranks a shop with 5.0★ and 1 review, while unrated shops rank below rated ones.
 */
export function bayesianScore(ratingAvg, reviewCount, priorRating = 3.8, minReviews = 3) {
  const avg = Number(ratingAvg) || 0;
  const count = Number(reviewCount) || 0;
  if (count <= 0 || avg <= 0) return 0;
  return (count / (count + minReviews)) * avg + (minReviews / (count + minReviews)) * priorRating;
}

export function distanceKm(lat1, lng1, lat2, lng2) {
  const a1 = parseCoord(lat1, -90, 90);
  const o1 = parseCoord(lng1, -180, 180);
  const a2 = parseCoord(lat2, -90, 90);
  const o2 = parseCoord(lng2, -180, 180);
  if (a1 === null || o1 === null || a2 === null || o2 === null) return null;
  const R = 6371;
  const dLat = ((a2 - a1) * Math.PI) / 180;
  const dLng = ((o2 - o1) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a1 * Math.PI) / 180) * Math.cos((a2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function formatDistance(km) {
  if (km === null || km === undefined || !Number.isFinite(km)) return '';
  if (km < 1) return `${Math.round(km * 1000)} m away`;
  return `${km.toFixed(1)} km away`;
}

export function buildLocationQuery(business) {
  if (!business) return '';
  const parts = [business.name, business.address, business.city].filter(Boolean);
  return parts.join(', ');
}

export function buildGoogleMapsUrl(business) {
  if (!business) return 'https://www.google.com/maps';
  if (isSafeHttpUrl(business.google_maps_url)) {
    return business.google_maps_url.trim();
  }
  const lat = parseCoord(business.latitude, -90, 90);
  const lng = parseCoord(business.longitude, -180, 180);
  const query =
    lat !== null && lng !== null
      ? `${lat},${lng}`
      : buildLocationQuery(business) || business.city || 'India';
  const params = new URLSearchParams({ api: '1', query });
  if (business.google_place_id) {
    params.set('query_place_id', business.google_place_id);
  }
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

export function buildDirectionsUrl(business) {
  const lat = parseCoord(business?.latitude, -90, 90);
  const lng = parseCoord(business?.longitude, -180, 180);
  const destination =
    lat !== null && lng !== null
      ? `${lat},${lng}`
      : buildLocationQuery(business) || business?.city || '';
  if (!destination) return 'https://www.google.com/maps';
  const params = new URLSearchParams({ api: '1', destination });
  if (business?.google_place_id) {
    params.set('destination_place_id', business.google_place_id);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function buildGoogleMapsSearchUrl(query, city) {
  const full = [query, city ? `in ${city}` : 'near me'].filter(Boolean).join(' ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(full || 'local shops')}`;
}

/**
 * Uses the official Google Maps Embed API when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set;
 * otherwise falls back to the free standard Google Maps iframe embed.
 */
export function buildGoogleMapsEmbedUrl({ business, query, city, zoom = 14 } = {}) {
  const embedKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (business) {
    const lat = parseCoord(business.latitude, -90, 90);
    const lng = parseCoord(business.longitude, -180, 180);
    const q = lat !== null && lng !== null ? `${lat},${lng}` : buildLocationQuery(business);
    if (embedKey) {
      const p = new URLSearchParams({ key: embedKey, zoom: String(zoom) });
      p.set('q', business.google_place_id ? `place_id:${business.google_place_id}` : q || business.city || 'India');
      return `https://www.google.com/maps/embed/v1/place?${p.toString()}`;
    }
    return `https://maps.google.com/maps?q=${encodeURIComponent(q || 'India')}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  }

  const fullQuery = [query, city ? `in ${city}` : 'near me'].filter(Boolean).join(' ') || 'local services India';
  if (embedKey) {
    const p = new URLSearchParams({ key: embedKey, q: fullQuery, zoom: String(city ? 12 : 11) });
    return `https://www.google.com/maps/embed/v1/search?${p.toString()}`;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(fullQuery)}&t=&z=${city ? 12 : 11}&ie=UTF8&iwloc=&output=embed`;
}

export function rankBusinesses(list = [], { sort = 'top', lat = null, lng = null } = {}) {
  const userLat = parseCoord(lat, -90, 90);
  const userLng = parseCoord(lng, -180, 180);

  const enriched = list.map(b => {
    const ratingAvg = Number(b.rating_avg) || 0;
    const reviewCount = Number(b.review_count) || 0;
    const score = bayesianScore(ratingAvg, reviewCount);
    const km = userLat !== null && userLng !== null ? distanceKm(userLat, userLng, b.latitude, b.longitude) : null;
    return { ...b, rating_avg: ratingAvg, review_count: reviewCount, _score: score, distance_km: km };
  });

  enriched.sort((a, b) => {
    if (sort === 'nearest') {
      if (a.distance_km !== null && b.distance_km !== null) {
        if (a.distance_km !== b.distance_km) return a.distance_km - b.distance_km;
      } else if (a.distance_km !== null) {
        return -1;
      } else if (b.distance_km !== null) {
        return 1;
      }
      if (b._score !== a._score) return b._score - a._score;
    } else if (sort === 'reviews') {
      if (b.review_count !== a.review_count) return b.review_count - a.review_count;
      if (b.rating_avg !== a.rating_avg) return b.rating_avg - a.rating_avg;
    } else if (sort === 'newest') {
      const diff = new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      if (diff !== 0) return diff;
    } else {
      // Default: 'top' — highest Bayesian weighted rating first, then review volume, then paid tie-break
      if (b._score !== a._score) return b._score - a._score;
      if (b.review_count !== a.review_count) return b.review_count - a.review_count;
      if (Boolean(b.paid) !== Boolean(a.paid)) return b.paid ? 1 : -1;
    }
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });

  // Mark #1 genuinely best-rated business (must actually have at least 1 review so we never mislead users)
  let topId = null;
  let bestScore = -1;
  for (const b of enriched) {
    if (b.review_count > 0 && b._score > bestScore) {
      bestScore = b._score;
      topId = b.id;
    }
  }

  return enriched.map(b => ({ ...b, is_top_pick: topId !== null && b.id === topId }));
}

export function isMissingColumnError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the')
  );
}

export function isMissingTableError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return code === '42P01' || code === 'PGRST205' || msg.includes('schema cache');
}

function getServerSupabase() {
  if (!isSupabaseConfigured) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export async function fetchApprovedBusinesses({
  q = '',
  city = '',
  cat = '',
  service = '',
  sort = 'top',
  lat = null,
  lng = null,
  limit = 60,
} = {}) {
  const client = getServerSupabase();
  if (!client) {
    return { data: [], error: null, configured: false, schemaReady: true };
  }

  const cleanQ = cleanFilter(q);
  const cleanCity = cleanFilter(city);
  const cleanService = cleanFilter(service);

  const runQuery = async (withExtended) => {
    let query = client
      .from('businesses')
      .select(withExtended ? FULL_BIZ_COLS : CORE_BIZ_COLS)
      .eq('status', 'approved');

    if (cleanQ) {
      const fields = withExtended ? ['name', 'category', 'service_tag', 'about'] : ['name', 'category', 'about'];
      query = query.or(fields.map(f => `${f}.ilike.%${cleanQ}%`).join(','));
    }

    if (cleanService && cleanService.toLowerCase() !== cleanQ.toLowerCase()) {
      const fields = withExtended ? ['name', 'category', 'service_tag', 'about'] : ['name', 'category', 'about'];
      query = query.or(fields.map(f => `${f}.ilike.%${cleanService}%`).join(','));
    }

    if (cleanCity) {
      query = query.ilike('city', `%${cleanCity}%`);
    }

    if (cat) {
      query = query.eq('category', cat);
    }

    if (withExtended) {
      query = query
        .order('rating_avg', { ascending: false })
        .order('review_count', { ascending: false });
    }
    query = query.order('paid', { ascending: false }).order('created_at', { ascending: false }).limit(limit);
    return query;
  };

  let res = await runQuery(true);
  let schemaReady = true;
  if (res.error && isMissingColumnError(res.error)) {
    schemaReady = false;
    res = await runQuery(false);
  }

  if (res.error) {
    return { data: [], error: res.error.message || 'Could not load businesses.', configured: true, schemaReady };
  }

  return {
    data: rankBusinesses(res.data || [], { sort, lat, lng }),
    error: null,
    configured: true,
    schemaReady,
  };
}

export async function fetchBusinessById(id) {
  const client = getServerSupabase();
  if (!client || !id) {
    return { data: null, error: null, configured: Boolean(client), schemaReady: true };
  }

  let res = await client
    .from('businesses')
    .select(FULL_BIZ_COLS)
    .eq('id', id)
    .eq('status', 'approved')
    .maybeSingle();

  let schemaReady = true;
  if (res.error && isMissingColumnError(res.error)) {
    schemaReady = false;
    res = await client
      .from('businesses')
      .select(CORE_BIZ_COLS)
      .eq('id', id)
      .eq('status', 'approved')
      .maybeSingle();
  }

  if (res.error) {
    return { data: null, error: res.error.message, configured: true, schemaReady };
  }

  return { data: res.data || null, error: null, configured: true, schemaReady };
}

export async function fetchBusinessReviews(businessId) {
  const client = getServerSupabase();
  if (!client || !businessId) return { data: [], tableReady: true };

  const res = await client
    .from('reviews')
    .select('id,business_id,user_id,author_name,rating,comment,created_at,updated_at')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (res.error) {
    if (isMissingTableError(res.error)) return { data: [], tableReady: false };
    return { data: [], tableReady: true, error: res.error.message };
  }

  return { data: res.data || [], tableReady: true };
}

export async function fetchAllApprovedForSitemap() {
  const client = getServerSupabase();
  if (!client) return [];

  let res = await client
    .from('businesses')
    .select('id,city,category,service_tag,updated_at,created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(500);

  if (res.error && isMissingColumnError(res.error)) {
    res = await client
      .from('businesses')
      .select('id,city,category,created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(500);
  }

  return res.data || [];
}

/**
 * Optional live Google Places API (New) lookup — server-side only.
 * Results are NOT stored in Supabase (to comply with Google Maps Platform Terms).
 */
export async function fetchGooglePlaces({ q = '', city = '', lat = null, lng = null, sort = 'top' } = {}) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return { configured: false, places: [], error: null };
  }

  const textQuery = [q, city ? `in ${city}` : 'near me'].filter(Boolean).join(' ').trim();
  if (!textQuery) {
    return { configured: true, places: [], error: null };
  }

  const userLat = parseCoord(lat, -90, 90);
  const userLng = parseCoord(lng, -180, 180);
  const body = {
    textQuery,
    maxResultCount: 10,
    languageCode: 'en',
  };
  if (userLat !== null && userLng !== null) {
    body.locationBias = {
      circle: {
        center: { latitude: userLat, longitude: userLng },
        radius: 15000,
      },
    };
  }

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.rating',
          'places.userRatingCount',
          'places.googleMapsUri',
          'places.nationalPhoneNumber',
          'places.internationalPhoneNumber',
          'places.websiteUri',
          'places.location',
          'places.regularOpeningHours.openNow',
          'places.primaryTypeDisplayName',
        ].join(','),
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        configured: true,
        places: [],
        error: `Google Places returned HTTP ${response.status}. Check that Places API (New) is enabled for your key.`,
      };
    }

    const json = await response.json();
    const mapped = (json.places || []).map(p => ({
      id: p.id,
      name: p.displayName?.text || 'Unnamed place',
      category: p.primaryTypeDisplayName?.text || 'Local business',
      address: p.formattedAddress || '',
      phone: p.nationalPhoneNumber || p.internationalPhoneNumber || '',
      website: isSafeHttpUrl(p.websiteUri) ? p.websiteUri : '',
      google_maps_url: isSafeHttpUrl(p.googleMapsUri) ? p.googleMapsUri : '',
      google_place_id: p.id || '',
      latitude: p.location?.latitude ?? null,
      longitude: p.location?.longitude ?? null,
      rating_avg: Number(p.rating) || 0,
      review_count: Number(p.userRatingCount) || 0,
      open_now: typeof p.regularOpeningHours?.openNow === 'boolean' ? p.regularOpeningHours.openNow : null,
      city: city || '',
    }));

    return {
      configured: true,
      source: 'google',
      places: rankBusinesses(mapped, { sort, lat: userLat, lng: userLng }),
      error: null,
    };
  } catch {
    return {
      configured: true,
      source: 'google',
      places: [],
      error: 'Could not reach Google Places right now. Please try again.',
    };
  }
}

const GEOAPIFY_CATEGORY_RULES = [
  { match: /electrician/i, categories: 'service.electrician,commercial.elektronics', unionCat: 'Home Services', tag: 'Electrician', useName: false },
  { match: /electric(al)?(\s+shop|\s+store|\s+supplies)?/i, categories: 'commercial.elektronics,commercial.houseware_and_hardware,service.electrician', unionCat: 'Shops', tag: 'Electrical Shop', useName: false },
  { match: /plumb/i, categories: 'service,commercial.houseware_and_hardware', unionCat: 'Home Services', tag: 'Plumber', useName: true },
  { match: /hardware|tools/i, categories: 'commercial.houseware_and_hardware', unionCat: 'Shops', tag: 'Hardware Store', useName: false },
  { match: /paint/i, categories: 'commercial.houseware_and_hardware.building_materials.paint,commercial.houseware_and_hardware', unionCat: 'Home Services', tag: 'Painter', useName: false },
  { match: /ac\s*repair|air\s*condition|appliance/i, categories: 'commercial.elektronics,service', unionCat: 'Home Services', tag: 'AC Repair', useName: true },
  { match: /carpent|furniture/i, categories: 'commercial.furniture_and_interior,service', unionCat: 'Home Services', tag: 'Carpenter', useName: true },
  { match: /mechanic|auto|car\s*repair|garage|bike/i, categories: 'service.vehicle,commercial.vehicle', unionCat: 'Professional Services', tag: 'Auto Mechanic', useName: false },
  { match: /chemist|pharmacy|medical\s*store/i, categories: 'healthcare.pharmacy', unionCat: 'Health', tag: 'Chemist & Pharmacy', useName: false },
  { match: /doctor|clinic|hospital|dentist/i, categories: 'healthcare.clinic_or_praxis,healthcare.hospital,healthcare.dentist', unionCat: 'Health', tag: 'Doctor & Clinic', useName: false },
  { match: /grocery|kirana|supermarket|general\s*store/i, categories: 'commercial.supermarket,commercial.food_and_drink', unionCat: 'Shops', tag: 'Grocery & Kirana', useName: false },
  { match: /mobile|phone|computer|laptop/i, categories: 'commercial.elektronics', unionCat: 'Shops', tag: 'Mobile Repair', useName: false },
  { match: /salon|parlour|parlor|barber|hair|beauty|spa/i, categories: 'service.beauty', unionCat: 'Beauty & Salon', tag: 'Salon & Parlour', useName: false },
  { match: /restaurant|cafe|food|dhaba|hotel|bakery/i, categories: 'catering.restaurant,catering.cafe,catering.fast_food', unionCat: 'Food & Restaurants', tag: 'Restaurant & Cafe', useName: false },
  { match: /tuition|coaching|school|college|academy/i, categories: 'education', unionCat: 'Education', tag: 'Coaching & Tuition', useName: false },
];

export function resolveGeoapifyQuery(q = '') {
  const cleaned = String(q || '').trim();
  for (const rule of GEOAPIFY_CATEGORY_RULES) {
    if (rule.match.test(cleaned)) {
      return {
        categories: rule.categories,
        unionCat: rule.unionCat,
        tag: rule.tag,
        nameFilter: rule.useName ? cleaned : '',
      };
    }
  }
  return {
    categories: 'commercial,service',
    unionCat: 'Shops',
    tag: cleaned || '',
    nameFilter: cleaned,
  };
}

/**
 * Free Geoapify Geocoding + Places API (powered by OpenStreetMap, no credit card required).
 * Server-side only; stores NO API key in client bundles.
 */
export async function fetchGeoapifyPlaces({
  q = '',
  city = '',
  lat = null,
  lng = null,
  sort = 'top',
  limit = 20,
} = {}) {
  const apiKey = process.env.GEOAPIFY_API_KEY;
  if (!apiKey) {
    return { configured: false, source: null, places: [], error: null };
  }

  let centerLat = parseCoord(lat, -90, 90);
  let centerLng = parseCoord(lng, -180, 180);

  if (centerLat === null || centerLng === null) {
    if (!city) {
      return {
        configured: true,
        source: 'geoapify',
        places: [],
        error: 'Enter a city name or click "Use my location (Near me)" to load nearby shops.',
      };
    }
    try {
      const geoParams = new URLSearchParams({
        text: `${city}, India`,
        limit: '1',
        format: 'json',
        apiKey,
      });
      const geoRes = await fetch(`https://api.geoapify.com/v1/geocode/search?${geoParams.toString()}`, {
        cache: 'no-store',
      });
      if (!geoRes.ok) {
        return {
          configured: true,
          source: 'geoapify',
          places: [],
          error: `Geoapify geocoding returned HTTP ${geoRes.status}. Check your GEOAPIFY_API_KEY.`,
        };
      }
      const geoJson = await geoRes.json();
      const first = geoJson.results?.[0];
      if (!first) {
        return {
          configured: true,
          source: 'geoapify',
          places: [],
          error: `Could not find "${city}" on the map. Try adding your state or a nearby major city.`,
        };
      }
      centerLat = Number(first.lat);
      centerLng = Number(first.lon);
    } catch {
      return {
        configured: true,
        source: 'geoapify',
        places: [],
        error: 'Could not reach Geoapify right now. Please try again.',
      };
    }
  }

  const rule = resolveGeoapifyQuery(q);
  const safeLimit = Math.min(40, Math.max(1, Number(limit) || 20));
  const radiusMeters = city ? 12000 : 8000;

  async function runPlaces(withName) {
    const params = new URLSearchParams({
      categories: rule.categories,
      filter: `circle:${centerLng},${centerLat},${radiusMeters}`,
      bias: `proximity:${centerLng},${centerLat}`,
      limit: String(safeLimit),
      lang: 'en',
      apiKey,
    });
    if (withName && rule.nameFilter) {
      params.set('name', rule.nameFilter);
    }
    const res = await fetch(`https://api.geoapify.com/v2/places?${params.toString()}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return { error: `Geoapify Places returned HTTP ${res.status}. Check your GEOAPIFY_API_KEY.`, features: [] };
    }
    const json = await res.json();
    return { error: null, features: Array.isArray(json.features) ? json.features : [] };
  }

  try {
    let result = await runPlaces(Boolean(rule.nameFilter));
    if (!result.error && result.features.length === 0 && rule.nameFilter) {
      // Retry without strict name filter so broad Indian searches still return nearby matches.
      result = await runPlaces(false);
    }
    if (result.error) {
      return { configured: true, source: 'geoapify', places: [], error: result.error };
    }

    const seen = new Set();
    const mapped = [];
    for (const f of result.features) {
      const p = f.properties || {};
      const name = (p.name || p.address_line1 || '').trim();
      if (!name) continue;
      const dedupeKey = `${name.toLowerCase()}|${(p.street || p.suburb || '').toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const pLat = parseCoord(p.lat, -90, 90);
      const pLng = parseCoord(p.lon, -180, 180);
      const phone = String(p.contact?.phone || p.datasource?.raw?.phone || p.datasource?.raw?.['contact:phone'] || '').trim();
      const rawWebsite = p.website || p.contact?.website || p.datasource?.raw?.website || '';
      const rawCategory = (p.categories || []).find(c => c.includes('.')) || p.categories?.[0] || rule.unionCat;
      const friendlyCat = rawCategory.split('.').pop().replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

      mapped.push({
        id: p.place_id || `${pLat},${pLng}-${name}`,
        name,
        category: friendlyCat || rule.unionCat,
        union_category: rule.unionCat,
        service_tag: rule.tag || '',
        address: p.formatted || [p.address_line1, p.address_line2].filter(Boolean).join(', '),
        phone,
        website: isSafeHttpUrl(rawWebsite) ? rawWebsite : '',
        google_maps_url:
          pLat !== null && pLng !== null
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${pLat},${pLng}`)}`
            : '',
        google_place_id: '',
        latitude: pLat,
        longitude: pLng,
        rating_avg: 0,
        review_count: 0,
        open_now: null,
        city: p.city || city || '',
        source: 'geoapify',
      });
    }

    return {
      configured: true,
      source: 'geoapify',
      places: rankBusinesses(mapped, { sort: sort === 'nearest' ? 'nearest' : sort, lat: centerLat, lng: centerLng }),
      error: null,
    };
  } catch {
    return {
      configured: true,
      source: 'geoapify',
      places: [],
      error: 'Could not reach Geoapify right now. Please try again.',
    };
  }
}

