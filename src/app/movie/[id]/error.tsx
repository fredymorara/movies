"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function MovieError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service if needed
    console.error("Movie Page Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg-primary text-white flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="glass-panel rounded-2xl p-8 max-w-md w-full text-center animate-fade-in border-accent-red/20 shadow-[0_0_30px_rgba(225,29,72,0.1)]">
          <div className="w-16 h-16 rounded-full bg-accent-red/10 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-accent-red" />
          </div>
          
          <h2 className="text-2xl font-bold font-outfit mb-3">Something went wrong!</h2>
          <p className="text-zinc-400 mb-8 text-sm">
            We couldn&apos;t load the details for this movie. The TMDB API might be temporarily unavailable, or the movie might not exist.
          </p>
          
          <div className="flex flex-col gap-3">
            <button
              onClick={() => reset()}
              className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-accent-red hover:bg-accent-red-light text-white font-bold rounded-xl transition-all"
            >
              <RefreshCcw className="w-4 h-4" />
              Try Again
            </button>
            <Link
              href="/"
              className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-xl transition-all"
            >
              <Home className="w-4 h-4" />
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
