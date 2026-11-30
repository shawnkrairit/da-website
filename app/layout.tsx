import type { Metadata, Viewport } from "next";
import { Newsreader, Noto_Sans_SC, Sarabun } from "next/font/google";
import { getLocale } from "next-intl/server";
import "./globals.css";

// Newsreader: editorial serif for headings (optical sizes). Sarabun: text and Thai.
const sarabun = Sarabun({
  variable: "--font-sarabun",
  weight: ["400", "500", "600"],
  subsets: ["latin", "thai"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
});

const noto_sans_sc = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dej-Udom & Associates - Thailand Law Firm in Bangkok | Corporate, IP & Immigration Lawyers",
  description: "Independent Bangkok law firm providing corporate, immigration, intellectual property, tax and dispute resolution legal services for international clients in Thailand.",
  icons: {
    icon: [
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/favicon.ico", type: "image/x-icon" },
    ],
    apple: [
      { url: "/icons/apple-icon.png" },
    ],
  },
};

// viewport-fit=cover makes env(safe-area-inset-*) real on iPhones (used by the phone action bar)
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const HTML_LANG: Record<string, string> = { en: "en", th: "th", cn: "zh-Hans" };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      lang={HTML_LANG[locale] ?? "en"}
      className={`light ${sarabun.variable} ${newsreader.variable} ${noto_sans_sc.variable} h-full antialiased bg-paper`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
