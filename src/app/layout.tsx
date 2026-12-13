import type { Metadata } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://lumora-azure-theta.vercel.app"),
  openGraph: { siteName: "Lumora", type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "Lumora — Social growth, delivered", template: "%s · Lumora" },
  description: "Premium social media growth for creators and brands. Views, likes and followers across TikTok, Instagram, YouTube and more, funded in naira.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
