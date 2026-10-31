import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

const geist = Geist({ subsets: ["latin"] });

const paletteInitScript = `(function(){try{var p=localStorage.getItem("manna-palette");document.documentElement.dataset.palette=p||"manna";}catch(e){document.documentElement.dataset.palette="manna";}})();`;

export const metadata: Metadata = {
  title: "Manna App",
  description: "Bread for your soul",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/manna-mascot.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Manna App",
  },
};

export const viewport: Viewport = {
  themeColor: "#f59e0b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-palette="manna" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
      </head>
      <body className={geist.className} suppressHydrationWarning>
        {children}
        <Analytics />
      </body>
    </html>

  );
}
