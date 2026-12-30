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

// Route through same-origin /sb proxy in local dev or on Vercel (*.vercel.app / VITE_USE_PROXY=true)
// so PC and mobile browsers work even when Wi-Fi ISP DNS blocks *.supabase.co.
const useSameOriginProxy =
  typeof window !== 'undefined' &&
  isSupabaseConfigured &&
  (import.meta.env.DEV ||
    window.location.hostname.endsWith('.vercel.app') ||
    import.meta.env.VITE_USE_PROXY === 'true');

const supabaseUrl = useSameOriginProxy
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
