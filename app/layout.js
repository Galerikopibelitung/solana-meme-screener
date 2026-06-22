import "./globals.css";

export const metadata = {
  title: "Solana Meme Screener | Real-Time Token Scanner",
  description:
    "Terminal pemindai token meme coin Solana terbaru — AI scoring, filter market cap & liquidity, sinyal Telegram otomatis.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-base-bg text-slate-200 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
