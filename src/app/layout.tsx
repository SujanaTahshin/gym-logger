import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Providers } from "@/contexts/Providers";
import { ThemeInitScript } from "@/contexts/ThemeContext";
import { AuthGuard } from "@/components/AuthGuard";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { PageTransition } from "@/components/PageTransition";
import { BottomNav } from "@/components/BottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gym Logger",
  description: "Minimal, mobile-first gym logging Progressive Web App",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "GymLog",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f1a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeInitScript />
      </head>
      <body
        className={`${geistSans.variable} font-sans antialiased bg-bg-primary text-text-primary`}
      >
        <ErrorBoundary>
          <Providers>
            <AuthGuard>
              <main
                className="mx-auto max-w-lg px-4 pb-24"
                style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
              >
                <PageTransition>{children}</PageTransition>
              </main>
              <BottomNav />
            </AuthGuard>
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}
