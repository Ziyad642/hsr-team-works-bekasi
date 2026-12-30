import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

export function getSupabaseConfigError(): string | null {
  if (!supabaseUrl || !supabaseUrl.trim()) {
    return 'Environment variable NEXT_PUBLIC_SUPABASE_URL belum diatur. Isi di .env.local (lokal) atau Environment Variables Vercel.';
  }
  if (!supabaseAnonKey || !supabaseAnonKey.trim()) {
    return 'Environment variable NEXT_PUBLIC_SUPABASE_ANON_KEY belum diatur. Isi di .env.local (lokal) atau Environment Variables Vercel.';
  }
  if (
    !supabaseUrl.startsWith('http://') &&
    !supabaseUrl.startsWith('https://')
  ) {
    return 'Format NEXT_PUBLIC_SUPABASE_URL tidak valid. Harus diawali https://...';
  }
  if (
    supabaseUrl.includes('YOUR_PROJECT_ID') ||
    supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
  ) {
    return 'NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY masih berisi placeholder. Ganti dengan kredensial asli project Supabase Anda.';
  }
  return null;
}

export function requireSupabaseClient(): SupabaseClient {
  const configError = getSupabaseConfigError();
  if (configError) {
    throw new Error(configError);
  }
  if (!client) {
    client = createClient(supabaseUrl as string, supabaseAnonKey as string);
  }
  return client;
}
