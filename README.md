# 🛰️ Solana Meme Screener

Terminal premium untuk memindai token meme coin Solana yang baru muncul dan berpotensi naik — lengkap dengan AI scoring, dashboard real-time bergaya Bloomberg Terminal, dan sinyal otomatis ke Telegram.

---

## 📦 Stack

| Layer      | Teknologi                          |
|------------|-------------------------------------|
| Frontend   | Next.js 14 (App Router) + TailwindCSS |
| Backend    | Netlify Functions (Node.js)         |
| Database   | Supabase (PostgreSQL)               |
| Data Source| DexScreener API                     |
| Notifikasi | Telegram Bot API                    |
| Hosting    | Netlify                             |

---

## 📁 Struktur Folder

```
solana-meme-screener/
├── app/                          # Next.js App Router (frontend)
│   ├── layout.js
│   ├── page.js                   # Dashboard utama
│   ├── globals.css
│   ├── components/                # Semua komponen UI
│   └── lib/                       # Supabase client & formatter (frontend)
├── netlify/
│   └── functions/
│       ├── scan-tokens.js         # Auto-scan tiap 5 menit (scheduled)
│       ├── get-tokens.js          # GET daftar token untuk dashboard
│       ├── stats.js               # GET ringkasan statistik
│       ├── telegram-webhook.js    # Webhook command bot (/status, /top)
│       └── _shared/                # Modul bersama (scoring, dexscreener, dll)
├── supabase/
│   └── schema.sql                 # Schema database lengkap
├── netlify.toml                   # Konfigurasi Netlify + cron + redirect
├── package.json
├── tailwind.config.js
├── next.config.js
└── .env.example
```

---

## ⚙️ FILTER & ATURAN SCAN

- **Chain**: hanya Solana (`chainId === "solana"`)
- **Market Cap**: $3,000 – $300,000
- **Liquidity**: minimal $1,000
- **Volume 24h**: minimal $500
- **Banned list**: token besar (SOL, USDC, BONK, JUP, dll) otomatis di-skip — lihat `netlify/functions/_shared/bannedList.js`
- **Interval scan**: setiap 5 menit (cron Netlify Scheduled Functions)
- **Auto-refresh dashboard**: setiap 30 detik

### AI Scoring (0–100)

| Faktor                          | Bobot |
|----------------------------------|-------|
| Volume 24h                       | 25%   |
| Liquidity                        | 20%   |
| Market cap sweet spot ($5K–$100K)| 15%   |
| Fresh token (< 24 jam)            | 15%   |
| Holder count (> 100)             | 10%   |
| Holder growth (> 5%)              | 10%   |
| Price trend positif               | 5%    |

| Skor    | Status       | Warna  |
|---------|--------------|--------|
| 85–100  | GEM          | Hijau  |
| 70–84   | STRONG BUY   | Biru   |
| 55–69   | WATCHLIST    | Kuning |
| 0–54    | AVOID        | Merah  |

> ⚠️ **Catatan jujur soal data holder**: DexScreener API tidak menyediakan jumlah holder secara langsung. Aplikasi ini mengestimasi holder & growth dari jumlah transaksi (`buys`/`sells`) 24 jam sebagai proxy — **bukan angka on-chain pasti**. Untuk akurasi penuh, lihat bagian "Upgrade ke Holder Data Akurat" di bawah.

---

## 🗄️ Setup Database (Supabase)

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** → New Query.
3. Copy-paste seluruh isi file `supabase/schema.sql`, lalu jalankan (Run).
4. Setelah sukses, cek tabel `tokens` dan view `token_stats` sudah muncul di **Table Editor**.
5. Ambil kredensial dari **Project Settings → API**:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE` (⚠️ jaga kerahasiaannya, jangan expose ke frontend)

---

## 🤖 Setup Telegram Bot

1. Chat ke [@BotFather](https://t.me/BotFather) di Telegram → kirim `/newbot` → ikuti instruksi → dapatkan **Bot Token** (`TELEGRAM_BOT_TOKEN`).
2. Tambahkan bot ke grup/channel kamu, atau chat langsung dengan bot.
3. Dapatkan **Chat ID**:
   - Kirim pesan apa saja ke bot/grup.
   - Buka di browser: `https://api.telegram.org/bot<BOT_TOKEN>/getUpdates`
   - Cari nilai `"chat":{"id": ...}` → itu `TELEGRAM_CHAT_ID` (untuk grup biasanya negatif, contoh `-1001234567890`).
4. **(Opsional) Setup webhook** agar bot bisa merespons command `/status` dan `/top`:
   ```bash
   curl -F "url=https://NAMA-SITE-KAMU.netlify.app/api/telegram-webhook" \
        https://api.telegram.org/bot<BOT_TOKEN>/setWebhook
   ```
   Setelah deploy ke Netlify dan domain sudah aktif, jalankan command di atas (ganti `NAMA-SITE-KAMU` dan `<BOT_TOKEN>`).
5. Test dengan kirim `/status` atau `/top` ke bot di Telegram.

---

## 🚀 Deploy ke Netlify

### A. Lewat Netlify CLI (rekomendasi untuk testing cepat)

```bash
npm install -g netlify-cli
cd solana-meme-screener
npm install
netlify login
netlify init
netlify deploy --prod
```

### B. Lewat Git + Netlify Dashboard (rekomendasi untuk production)

1. Push folder project ini ke repository GitHub/GitLab/Bitbucket.
2. Login ke [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**.
3. Pilih repository kamu.
4. Build settings akan otomatis terbaca dari `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Functions directory: `netlify/functions`
5. Sebelum deploy, buka **Site settings → Environment variables**, tambahkan semua variabel dari `.env.example`:
   ```
   SUPABASE_URL
   SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE
   NEXT_PUBLIC_SUPABASE_URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY
   TELEGRAM_BOT_TOKEN
   TELEGRAM_CHAT_ID
   ```
6. Klik **Deploy site**.
7. Pastikan plugin `@netlify/plugin-nextjs` terinstall otomatis (sudah didefinisikan di `netlify.toml`).

### C. Verifikasi Scheduled Function aktif

Setelah deploy, buka tab **Functions** di Netlify Dashboard. Pastikan `scan-tokens` muncul dengan label **Scheduled** (`*/5 * * * *`). Netlify akan menjalankannya otomatis tiap 5 menit — tidak perlu cron eksternal.

Untuk trigger manual (testing), buka:
```
https://NAMA-SITE-KAMU.netlify.app/.netlify/functions/scan-tokens
```

---

## 💻 Development Lokal

```bash
npm install
netlify dev
```

`netlify dev` menjalankan Next.js DAN Netlify Functions sekaligus secara lokal (lebih akurat daripada `next dev` saja, karena redirect `/api/*` ke functions perlu Netlify dev server). Buat file `.env` di root (copy dari `.env.example`) sebelum menjalankan.

Akses di `http://localhost:8888`.

---

## 🔐 Keamanan

- `SUPABASE_SERVICE_ROLE` **hanya** dipakai di Netlify Functions (backend), tidak pernah dikirim ke browser.
- Frontend hanya memakai `anon key` yang dibatasi oleh **Row Level Security** (read-only, lihat `supabase/schema.sql`).
- Endpoint `scan-tokens` bisa diakses publik untuk trigger manual — jika ingin membatasi, tambahkan pengecekan header secret menggunakan env `SCAN_SECRET` (sudah disiapkan slot-nya di `.env.example`, tambahkan validasinya sendiri di `scan-tokens.js` jika diperlukan).

---

## 🔧 Upgrade ke Holder Data Akurat (opsional, direkomendasikan untuk produksi serius)

Ganti isi `netlify/functions/_shared/holderEstimate.js` dengan pemanggilan ke salah satu:
- **Helius API** — `getTokenAccounts` / DAS API (https://docs.helius.dev)
- **Birdeye API** — endpoint `/defi/token_holder` (https://docs.birdeye.so)
- **Solana RPC langsung** — `getProgramAccounts` pada Token Program, filter by mint (lebih lambat & rate-limited tanpa RPC provider berbayar)

Struktur fungsi (`estimateHolders`, `estimateHolderGrowth`) sudah modular sehingga tinggal diganti isi implementasinya tanpa mengubah `scan-tokens.js`.

---

## 📊 Kolom Tabel Dashboard

Rank · Icon · Symbol · Name · MCAP · Liquidity · Volume 24h · 24h % · Age · Holders · Holder Growth 24h · Status · AI Score (ring) · Copy CA · Link Chart

---

## 🛠️ Troubleshooting

| Masalah | Solusi |
|---|---|
| Dashboard kosong terus | Cek tab Functions di Netlify — pastikan `scan-tokens` sudah pernah jalan minimal sekali. Trigger manual via URL functions. |
| Error "Missing SUPABASE_URL" | Pastikan environment variables sudah diset di Netlify Site settings, lalu **redeploy**. |
| Telegram tidak kirim pesan | Cek `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` benar, dan bot sudah jadi admin/member di grup tujuan. |
| Holder count terlihat aneh/rendah | Ingat ini adalah estimasi dari transaksi, bukan data on-chain asli — lihat bagian upgrade di atas. |
