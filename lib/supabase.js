import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Keep client-side code safe during build or before .env.local is configured.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key'
);

export const CATS = [
  'Food & Restaurants',
  'Home Services',
  'Health',
  'Education',
  'Shops',
  'Beauty & Salon',
  'Professional Services',
  'Other',
];

export const SERVICES = [
  { name: 'Electrician', slug: 'electrician', cat: 'Home Services', hindi: 'इलेक्ट्रीशियन' },
  { name: 'Electrical Shop', slug: 'electrical-shop', cat: 'Shops', hindi: 'बिजली की दुकान' },
  { name: 'Plumber', slug: 'plumber', cat: 'Home Services', hindi: 'प्लंबर' },
  { name: 'AC Repair', slug: 'ac-repair', cat: 'Home Services', hindi: 'एसी रिपेयर' },
  { name: 'Carpenter', slug: 'carpenter', cat: 'Home Services', hindi: 'बढ़ई' },
  { name: 'Painter', slug: 'painter', cat: 'Home Services', hindi: 'पेंटर' },
  { name: 'Hardware Store', slug: 'hardware-store', cat: 'Shops', hindi: 'हार्डवेयर' },
  { name: 'Appliance Repair', slug: 'appliance-repair', cat: 'Home Services', hindi: 'उपकरण रिपेयर' },
  { name: 'Auto Mechanic', slug: 'auto-mechanic', cat: 'Professional Services', hindi: 'मैकेनिक' },
  { name: 'Chemist & Pharmacy', slug: 'pharmacy', cat: 'Health', hindi: 'दवा की दुकान' },
  { name: 'Doctor & Clinic', slug: 'clinic', cat: 'Health', hindi: 'क्लिनिक' },
  { name: 'Grocery & Kirana', slug: 'grocery', cat: 'Shops', hindi: 'किराना' },
  { name: 'Mobile Repair', slug: 'mobile-repair', cat: 'Shops', hindi: 'मोबाइल रिपेयर' },
  { name: 'Salon & Parlour', slug: 'salon', cat: 'Beauty & Salon', hindi: 'सैलून' },
  { name: 'Restaurant & Cafe', slug: 'restaurant', cat: 'Food & Restaurants', hindi: 'रेस्टोरेंट' },
  { name: 'Coaching & Tuition', slug: 'tuition', cat: 'Education', hindi: 'ट्यूशन' },
];

export const POPULAR_CITIES = [
  'Mumbai',
  'Delhi',
  'Bengaluru',
  'Pune',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Jaipur',
  'Ahmedabad',
  'Lucknow',
];
