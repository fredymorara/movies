import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";
import { ContinueWatchingProvider } from "@/contexts/ContinueWatchingContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Flic Movies";

const siteUrlRaw = process.env.NEXT_PUBLIC_SITE_URL || "https://flicmovies.me";
const siteUrl = siteUrlRaw.replace('https://www.', 'https://');

const seoTitle = `${appName} | Watch Free Movies Online`;
const seoDescription = "Free movies & TV shows online, here you can watch movies and TV shows online in high quality for free without annoying advertisements, just come and enjoy your favorite content online.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: '/',
  },
  title: {
    default: seoTitle,
    template: `%s | ${appName}`,
  },
  description: seoDescription,
  keywords: ["free movies online", "watch movies online", "high quality", "free movies without advertising", "stream tv shows", "free streaming"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: seoTitle,
    description: seoDescription,
    siteName: appName,
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "W7CtRpyrDI4SkKHUB-oR7zo7KD0Oa4-WPCu-F5hbOl0",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="min-h-screen bg-bg-primary text-white font-sans antialiased flex flex-col">
        <QueryProvider>
          <AuthProvider>
            <ContinueWatchingProvider>
              <Navbar />
              <main className="flex-1 w-full pb-8">
                <ErrorBoundary>
                  {children}
                </ErrorBoundary>
              </main>
              <Footer />
            </ContinueWatchingProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
