-- =====================================================================
-- SOLANA MEME SCREENER — SUPABASE SCHEMA
-- Jalankan script ini di: Supabase Dashboard > SQL Editor > New Query
-- =====================================================================

-- Hapus dulu jika sebelumnya pernah dibuat (aman untuk re-run)
drop table if exists public.tokens cascade;
drop table if exists public.signal_logs cascade;

-- =====================================================================
-- TABEL UTAMA: tokens
-- =====================================================================
create table public.tokens (
  id                    bigint generated always as identity primary key,

  -- Identitas token
  address               text not null unique,
  symbol                text not null,
  name                  text not null,
  image_url             text,

  -- Metrik market
  market_cap            numeric(20, 2) default 0,
  liquidity             numeric(20, 2) default 0,
  volume_24h            numeric(20, 2) default 0,
  volume_1h             numeric(20, 2) default 0,

  -- Harga
  price                 numeric(30, 12) default 0,
  price_change_24h      numeric(10, 2) default 0,

  -- Holder
  total_holders         integer default 0,
  holder_growth_24h     numeric(10, 2) default 0,

  -- Umur token & link
  age_hours             numeric(10, 2) default 0,
  dex_url               text,
  pair_address          text,

  -- AI Scoring
  ai_score              integer default 0,
  status                text default 'AVOID' check (status in ('GEM', 'STRONG_BUY', 'WATCHLIST', 'AVOID')),
  accumulation_status   text default 'NEUTRAL' check (accumulation_status in ('ACCUMULATING', 'DISTRIBUTING', 'NEUTRAL')),

  -- Notifikasi
  gem_alert_sent        boolean default false,

  -- Timestamps
  first_seen            timestamptz default now(),
  last_scan             timestamptz default now()
);

-- =====================================================================
-- INDEXES — untuk query cepat di dashboard
-- =====================================================================
create index idx_tokens_status      on public.tokens (status);
create index idx_tokens_ai_score    on public.tokens (ai_score desc);
create index idx_tokens_last_scan   on public.tokens (last_scan desc);
create index idx_tokens_market_cap  on public.tokens (market_cap);
create index idx_tokens_symbol      on public.tokens (symbol);

-- =====================================================================
-- TABEL LOG SINYAL — riwayat notifikasi Telegram yang terkirim
-- =====================================================================
create table public.signal_logs (
  id            bigint generated always as identity primary key,
  token_address text not null references public.tokens(address) on delete cascade,
  symbol        text not null,
  ai_score      integer not null,
  status        text not null,
  message       text,
  sent_at       timestamptz default now()
);

create index idx_signal_logs_token on public.signal_logs (token_address);

-- =====================================================================
-- FUNCTION: auto-update last_scan tiap kali row di-update
-- =====================================================================
create or replace function public.touch_last_scan()
returns trigger as $$
begin
  new.last_scan = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_touch_last_scan
  before update on public.tokens
  for each row
  execute function public.touch_last_scan();

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- Frontend (anon key) hanya boleh READ.
-- Insert/Update/Delete hanya lewat service_role (dipakai backend functions).
-- =====================================================================
alter table public.tokens enable row level security;
alter table public.signal_logs enable row level security;

create policy "Public read access - tokens"
  on public.tokens for select
  using (true);

create policy "Public read access - signal_logs"
  on public.signal_logs for select
  using (true);

-- Catatan: tidak ada policy insert/update/delete untuk role anon,
-- jadi otomatis ditolak kecuali memakai service_role key (bypass RLS).

-- =====================================================================
-- VIEW: ringkasan statistik untuk dashboard (stat cards)
-- =====================================================================
create or replace view public.token_stats as
select
  count(*)                                          as total_tokens,
  count(*) filter (where status = 'GEM')            as total_gem,
  count(*) filter (where status = 'STRONG_BUY')      as total_strong_buy,
  count(*) filter (where status = 'WATCHLIST')       as total_watchlist,
  count(*) filter (where status = 'AVOID')           as total_avoid,
  max(last_scan)                                     as last_scan_at
from public.tokens;

-- =====================================================================
-- SELESAI
-- =====================================================================
-- Setelah ini jalan, cek dengan:
-- select * from public.tokens limit 10;
-- select * from public.token_stats;
