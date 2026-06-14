import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { I18nProvider } from "@/lib/i18n/provider";
import { AppNav } from "@/components/layout/AppNav";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "OpenSign — Sign Language Communication",
  description: "Real-time client-side sign language recognition and two-way communication PWA",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "OpenSign",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e40af",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): JSX.Element {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} min-h-screen bg-background font-sans text-foreground antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <I18nProvider>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
            >
              Skip to main content
            </a>
            <header className="border-b bg-card">
              <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                <div>
                  <p className="text-lg font-bold text-primary">OpenSign</p>
                  <p className="text-xs text-muted-foreground">Client-side sign communication</p>
                </div>
              </div>
              <AppNav />
            </header>
            {children}
            <InstallPrompt />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
