import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
export const CATS = ['Food & Restaurants','Home Services','Health','Education','Shops','Beauty & Salon','Professional Services','Other'];
