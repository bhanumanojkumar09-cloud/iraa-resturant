import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const directSupabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(
  directSupabaseUrl &&
    supabaseAnonKey &&
    directSupabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 20
);

// In local dev, route through Vite's /sb proxy (which resolves via 1.1.1.1/8.8.8.8)
// so PC and mobile browsers work even when Wi-Fi ISP DNS blocks *.supabase.co.
const supabaseUrl =
  import.meta.env.DEV && typeof window !== 'undefined' && isSupabaseConfigured
    ? `${window.location.origin}/sb`
    : directSupabaseUrl;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID?.trim() || '';
export const ADMIN_DEFAULT_EMAIL = import.meta.env.VITE_ADMIN_EMAIL?.trim() || 'admin@iraarestaurant.in';
