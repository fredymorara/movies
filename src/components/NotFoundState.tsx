'use client';

interface NotFoundStateProps {
  title: string;
  description: string;
}

export function NotFoundState({ title, description }: NotFoundStateProps) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-bg-primary px-4 animate-fade-in">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            className="text-zinc-500"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h1 className="text-3xl font-outfit font-bold text-white mb-3 tracking-tight">{title}</h1>
        <p className="text-zinc-400 mb-8 font-medium">{description}</p>
        <button
          onClick={() => globalThis.window.history.back()}
          className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-zinc-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:scale-105 active:scale-95"
        >
          Go Back
        </button>
      </div>
    </div>
  );
}
