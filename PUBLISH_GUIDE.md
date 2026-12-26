# Union — Publish & Google Maps Directory Checklist

Everything in the codebase is ready. Complete these steps to publish your live Google Maps directory and get indexed on Google.

## 1. Run the Supabase SQL migration
1. Open your project in **Supabase Dashboard > SQL Editor**.
2. Copy the entire contents of [`supabase/migrations/001_directory_maps_reviews.sql`](supabase/migrations/001_directory_maps_reviews.sql).
3. Click **Run**.
   - Adds `service_tag`, `google_maps_url`, `google_place_id`, `latitude`, `longitude`, `rating_avg`, `review_count`, and `updated_at` to `public.businesses`.
   - Creates `public.reviews` with Row Level Security and an automatic trigger that updates business ratings whenever a review is added, edited, or deleted.
   - Adds indexes and ensures approved businesses are publicly readable for Google SEO.

## 2. Set your environment variables
Copy `.env.example` to `.env.local` for local testing, and add the same variables in your hosting provider (e.g., **Vercel > Project Settings > Environment Variables**):

| Variable | Required? | What to put |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Your Supabase publishable/anon key |
| `NEXT_PUBLIC_SITE_URL` | Yes (prod) | Your live domain, e.g. `https://uniondirectory.in` (no trailing slash) |
| `GEOAPIFY_API_KEY` | Recommended | Free API key from [myprojects.geoapify.com](https://myprojects.geoapify.com/) (no credit card required). Enables live nearby shop cards (OpenStreetMap data) and the one-click bulk importer in `/admin`. |
| `GOOGLE_MAPS_API_KEY` | Optional | Server-only Google Cloud key with **Places API (New)** enabled. Takes priority over Geoapify when set. Enables live Google Maps ratings, review counts, open status, and phone numbers. |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional | HTTP-referrer-restricted key with **Maps Embed API** enabled. Leave blank to use the free standard Google Maps iframe embed. |
| `GOOGLE_SITE_VERIFICATION` | Optional | Meta verification token from Google Search Console. |

> **Security:** Never push `.env.local` or paste API keys into GitHub or chat. Keep keys in `.env.local` on your computer and in **Vercel → Project Settings → Environment Variables** for the live site.
>
> **Google Maps Terms:** Do not copy/scrape Google reviews into your database. The built-in `/api/places` route fetches Google data live on demand (`cache: 'no-store'`). OpenStreetMap data from Geoapify *can* be saved to Supabase with `© OpenStreetMap contributors` attribution.

## 3. Add real businesses with specific service tags & maps
In **Admin** (`/admin`) or **List your business** (`/list`), fill in:
- **Specific service** (e.g., `Electrician`, `Electrical Shop`, `Plumber`, `AC Repair`)
- **City** and full **Address**
- **Google Maps link** (optional — share link from Google Maps)
- **Latitude / Longitude** (optional — enables accurate *"Near me"* distance sorting)

Once approved, each business automatically gets:
- Clean SEO URL: `/business/<id>`
- Embedded Google Map + **Get directions** & **Call now** buttons
- Customer review section + `LocalBusiness` & `AggregateRating` structured data for Google
- Automatic inclusion in `/sitemap.xml` and `/directory/<service>/<city>`

## 4. Deploy (Vercel recommended)
1. Push/connect `vibingaloneforsure-hash/union-web` to [Vercel](https://vercel.com).
2. Add the environment variables from Step 2.
3. Deploy and confirm these pages load cleanly on your live domain:
   - `/`
   - `/directory`
   - `/directory/electrician/pune` (or your city)
   - `/search?q=electrician`
   - `/sitemap.xml`
   - `/robots.txt`

## 5. Submit to Google Search Console
1. Go to [Google Search Console](https://search.google.com/search-console) and add your live domain.
2. Verify ownership using DNS or the `GOOGLE_SITE_VERIFICATION` env var (redeploy after setting it).
3. Open **Sitemaps** and submit: `https://YOUR-DOMAIN/sitemap.xml`
4. Test a live business page and directory page in [Google Rich Results Test](https://search.google.com/test/rich-results) to verify `LocalBusiness`, `AggregateRating`, and `ItemList` markup.
5. Keep adding real shops, encourage genuine customer reviews, and write helpful descriptions — that's what drives rankings for searches like *"electrician near me"* over time.
