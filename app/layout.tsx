import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Thai } from "next/font/google";
import { getLocale } from "next-intl/server";
import "./globals.css";

// One sans family for every language: IBM Plex Sans (Latin) and its Thai companion share
// proportions. Chinese uses the reader's own system fonts (see :lang(zh-Hans) in globals.css).
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

// preloaded like the Latin face: Thai is on every page (the language switcher), and without it Thai pages swap
// fonts a second time, later, and their headings change line count (about 8 KB per weight)
const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  weight: ["400", "500", "600"],
  subsets: ["thai"],
});

export const metadata: Metadata = {
  title: "Dej-Udom & Associates - Thailand Law Firm in Bangkok | Corporate, IP & Immigration Lawyers",
  description: "Dej-Udom & Associates is a law firm established in Bangkok in 1986.",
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
      data-scroll-behavior="smooth"
      className={`light ${plex.variable} ${plexThai.variable} h-full antialiased bg-paper`}
    >
      <body className="relative min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
