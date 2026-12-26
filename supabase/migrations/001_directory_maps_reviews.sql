-- Union Google Maps Directory, Reviews & Top-Rated Ranking Migration
-- Run this once in Supabase Dashboard > SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS / DROP ... IF EXISTS).

-- 1. Extend public.businesses with service keywords, Google Maps fields, and cached rating summary
alter table public.businesses
  add column if not exists service_tag text,
  add column if not exists google_maps_url text,
  add column if not exists google_place_id text,
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists rating_avg numeric(3,2) not null default 0,
  add column if not exists review_count integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

-- Fast lookup indexes for search, SEO directory pages, and ranking
create index if not exists idx_businesses_status_city_cat
  on public.businesses (status, city, category);

create index if not exists idx_businesses_status_service_city
  on public.businesses (status, service_tag, city);

create index if not exists idx_businesses_status_rating
  on public.businesses (status, rating_avg desc, review_count desc);

-- Validate coordinates when provided
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'businesses_lat_lng_range'
  ) then
    alter table public.businesses
      add constraint businesses_lat_lng_range check (
        (latitude is null or (latitude >= -90 and latitude <= 90)) and
        (longitude is null or (longitude >= -180 and longitude <= 180))
      );
  end if;
end $$;

-- 2. Create public.reviews table matching the exact data type of public.businesses.id
do $$
declare
  biz_id_type text;
begin
  select format_type(a.atttypid, a.atttypmod)
    into biz_id_type
    from pg_attribute a
    join pg_class c on c.oid = a.attrelid
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname = 'businesses'
     and a.attname = 'id'
     and not a.attisdropped;

  if biz_id_type is null then
    raise exception 'Could not find public.businesses.id column';
  end if;

  execute format($sql$
    create table if not exists public.reviews (
      id uuid primary key default gen_random_uuid(),
      business_id %s not null references public.businesses(id) on delete cascade,
      user_id uuid references auth.users(id) on delete set null default auth.uid(),
      author_name text not null check (char_length(trim(author_name)) between 2 and 80),
      rating smallint not null check (rating between 1 and 5),
      comment text not null default '' check (char_length(comment) <= 1000),
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      unique (business_id, user_id)
    )
  $sql$, biz_id_type);
end $$;

create index if not exists idx_reviews_business_created
  on public.reviews (business_id, created_at desc);

-- 3. Row Level Security on public.reviews
alter table public.reviews enable row level security;

drop policy if exists "Anyone can read reviews for approved businesses" on public.reviews;
create policy "Anyone can read reviews for approved businesses"
  on public.reviews for select
  using (
    exists (
      select 1 from public.businesses b
      where b.id = reviews.business_id and b.status = 'approved'
    )
    or public.is_admin()
    or auth.uid() = user_id
  );

drop policy if exists "Signed-in users can add reviews" on public.reviews;
create policy "Signed-in users can add reviews"
  on public.reviews for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.businesses b
      where b.id = reviews.business_id and b.status = 'approved'
    )
  );

drop policy if exists "Users can update their own reviews" on public.reviews;
create policy "Users can update their own reviews"
  on public.reviews for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users or admins can delete reviews" on public.reviews;
create policy "Users or admins can delete reviews"
  on public.reviews for delete
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- 4. Keep businesses.rating_avg and businesses.review_count automatically in sync
create or replace function public.refresh_business_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_id text;
begin
  target_id := coalesce(NEW.business_id::text, OLD.business_id::text);

  update public.businesses b
     set rating_avg = coalesce((
           select round(avg(r.rating)::numeric, 2)
           from public.reviews r
           where r.business_id::text = target_id
         ), 0),
         review_count = (
           select count(*)::integer
           from public.reviews r
           where r.business_id::text = target_id
         ),
         updated_at = now()
   where b.id::text = target_id;

  return coalesce(NEW, OLD);
end;
$$;

drop trigger if exists trg_reviews_refresh_rating on public.reviews;
create trigger trg_reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_business_rating();

-- 5. Touch updated_at on review edits
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  NEW.updated_at := now();
  return NEW;
end;
$$;

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.touch_updated_at();

-- 6. Ensure anonymous/public users can read approved businesses (for SEO pages & sitemap)
drop policy if exists "Public can read approved businesses" on public.businesses;
create policy "Public can read approved businesses"
  on public.businesses for select
  using (status = 'approved');
