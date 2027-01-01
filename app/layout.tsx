import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import splash from "@/lib/splash.json";
import ThemeProvider, { themeInitScript } from "@/components/ThemeProvider";
import { SITE_URL } from "@/lib/site";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { type: "website", siteName: "MySarthi", title: "MySarthi · Geeta AI", description: "Read the Bhagavad Gita in Hindi and English, play learning games, and learn from Krishna.", url: "/", images: [{ url: "/icons/icon-512.png", width: 512, height: 512 }] },
  twitter: { card: "summary", title: "MySarthi · Geeta AI" },
  title: { default: "MySarthi · Geeta AI", template: "%s · MySarthi" },
  description: "Read the Bhagavad Gita in Hindi and English, play learning games, and learn from Krishna.",
  applicationName: "MySarthi",
  appleWebApp: {
    capable: true,
    title: "MySarthi",
    statusBarStyle: "black-translucent",
    startupImage: splash.map((s) => ({ url: s.url, media: s.media })),
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
