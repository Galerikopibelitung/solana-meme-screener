/**
 * NETLIFY FUNCTION: get-tokens
 * Mengembalikan daftar token untuk ditampilkan di dashboard.
 * Query params opsional:
 *   ?status=GEM|STRONG_BUY|WATCHLIST|AVOID|ALL
 *   ?search=symbolOrName
 *   ?limit=100
 */

const { getSupabaseAdmin } = require("./_shared/supabaseAdmin");

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  try {
    const supabase = getSupabaseAdmin();
    const params = event.queryStringParameters || {};
    const status = (params.status || "ALL").toUpperCase();
    const search = (params.search || "").trim();
    const limit = Math.min(Number(params.limit) || 200, 500);

    let query = supabase
      .from("tokens")
      .select("*")
      .order("ai_score", { ascending: false })
      .limit(limit);

    if (status !== "ALL") {
      query = query.eq("status", status);
    }

    if (search) {
      query = query.or(`symbol.ilike.%${search}%,name.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, tokens: data || [] }),
    };
  } catch (err) {
    console.error("[get-tokens] Error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: err.message }),
    };
  }
};
