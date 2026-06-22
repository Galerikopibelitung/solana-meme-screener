const { createClient } = require("@supabase/supabase-js");

/**
 * Supabase client dengan SERVICE ROLE key.
 * Hanya dipakai di backend (Netlify Functions), TIDAK PERNAH di frontend,
 * karena service role bisa bypass Row Level Security.
 */
function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE;

  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL atau SUPABASE_SERVICE_ROLE di environment variables."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

module.exports = { getSupabaseAdmin };
