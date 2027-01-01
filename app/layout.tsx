import type { Metadata, Viewport } from "next";
import "./globals.css";
import ThemeProvider, { themeInitScript } from "@/components/ThemeProvider";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: { default: "MySarthi · Geeta AI", template: "%s · MySarthi" },
  description: "Read the Bhagavad Gita in Hindi and English, play learning games, and learn from Krishna.",
  applicationName: "MySarthi",
  appleWebApp: { capable: true, title: "MySarthi", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b1026",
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
