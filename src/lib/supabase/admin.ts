import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase Admin Client menggunakan SERVICE_ROLE_KEY.
 * HANYA boleh dipanggil di Server Actions / Route Handlers setelah memverifikasi RBAC.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur di .env.local"
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}