import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";
import { ContinueWatchingProvider } from "@/contexts/ContinueWatchingContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Flic Movies";

export const metadata: Metadata = {
  title: {
    default: `${appName} — Stream Movies & TV Shows`,
    template: `%s | ${appName}`,
  },
  description: `${appName} is your premium destination for streaming movies and TV shows. Browse trending content, discover new favorites, and enjoy unlimited entertainment.`,
  keywords: ["streaming", "movies", "tv shows", "watch online", "entertainment"],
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
          <ContinueWatchingProvider>
            <Navbar />
            <main className="flex-1 w-full pb-32">
              {children}
            </main>
            <Footer />
          </ContinueWatchingProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
