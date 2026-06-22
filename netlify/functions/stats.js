/**
 * NETLIFY FUNCTION: stats
 * Mengembalikan ringkasan statistik untuk 4 stat cards di dashboard:
 * Total Token, GEM, Strong Buy, Watchlist.
 */

const { getSupabaseAdmin } = require("./_shared/supabaseAdmin");

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  try {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase.from("token_stats").select("*").single();

    if (error) throw error;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        stats: {
          total_tokens: data.total_tokens || 0,
          total_gem: data.total_gem || 0,
          total_strong_buy: data.total_strong_buy || 0,
          total_watchlist: data.total_watchlist || 0,
          total_avoid: data.total_avoid || 0,
          last_scan_at: data.last_scan_at,
        },
      }),
    };
  } catch (err) {
    console.error("[stats] Error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};
