/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { Settings, Bookmark, LogOut } from 'lucide-react';
import { ProfileSettings } from '@/components/ProfileSettings';
import { WatchlistGrid } from '@/components/WatchlistGrid';

function ProfileSkeleton() {
  return (
    <div className="relative min-h-screen bg-bg-primary pt-20 md:pt-24 pb-16 overflow-x-clip" aria-hidden="true">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-6 lg:space-y-8">
        <div className="space-y-2.5">
          <div className="h-9 sm:h-10 w-56 rounded-xl skeleton-shimmer" />
          <div className="h-4 w-80 max-w-full rounded skeleton-shimmer" />
        </div>

        {/* Mobile / Tablet Compact Identity + Segmented Switcher Skeleton */}
        <div className="lg:hidden space-y-4">
          <div className="glass-acrylic rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full skeleton-shimmer shrink-0" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 rounded skeleton-shimmer" />
                <div className="h-3 w-40 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-9 w-24 rounded-xl skeleton-shimmer shrink-0" />
          </div>
          <div className="glass-acrylic rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
            <div className="h-10 rounded-xl skeleton-shimmer" />
            <div className="h-10 rounded-xl skeleton-shimmer" />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
          <div className="hidden lg:block w-72 xl:w-80 shrink-0 space-y-4">
            <div className="glass-acrylic rounded-2xl p-6 flex flex-col items-center gap-3">
              <div className="w-24 h-24 rounded-full skeleton-shimmer" />
              <div className="h-5 w-32 rounded skeleton-shimmer" />
              <div className="h-3.5 w-44 rounded skeleton-shimmer" />
            </div>
            <div className="glass-acrylic rounded-2xl p-2.5 space-y-2">
              <div className="h-11 w-full rounded-xl skeleton-shimmer" />
              <div className="h-11 w-full rounded-xl skeleton-shimmer" />
            </div>
          </div>

          <div className="flex-1 min-w-0 w-full">
            <div className="glass-acrylic rounded-2xl p-4 sm:p-8 lg:p-10 min-h-0 lg:min-h-[540px] space-y-6">
              <div className="h-7 w-48 rounded-lg skeleton-shimmer" />
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 h-72 rounded-2xl skeleton-shimmer" />
                <div className="xl:col-span-5 h-72 rounded-2xl skeleton-shimmer" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileDashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'settings';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  if (loading || !user) {
    return <ProfileSkeleton />;
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    router.replace(`/profile?tab=${tab}`, { scroll: false });
  };

  return (
    <div className="relative min-h-screen bg-bg-primary pt-20 md:pt-24 pb-16 overflow-x-clip animate-fade-in">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[45svh] bg-[radial-gradient(ellipse_at_top,rgba(225,29,72,0.12)_0%,transparent_65%)]"
      />

      <div className="relative z-10 max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-6 lg:space-y-8">
        <header className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-outfit font-black text-white tracking-tight">
            My <span className="text-accent-red">Account</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-400">
            Manage your profile details, security, and saved titles.
          </p>
        </header>

        {/* Mobile / Tablet Compact Identity + Segmented Switcher */}
        <div className="lg:hidden space-y-4">
          <div className="glass-acrylic rounded-2xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full bg-bg-tertiary border-2 border-accent-red/40 flex items-center justify-center overflow-hidden shrink-0 shadow-[0_0_16px_rgba(225,29,72,0.2)]">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-white text-lg">{user.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white truncate">{user.name}</h2>
                <p className="text-xs text-zinc-400 truncate">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => { logout(); router.push('/'); }}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-accent-red/25 bg-accent-red/10 px-3.5 py-2 text-xs font-semibold text-accent-red-light hover:bg-accent-red/20 hover:text-white active:scale-95 transition-[background-color,border-color,color,transform]"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>

          <nav aria-label="Account sections" className="glass-acrylic rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleTabChange('settings')}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold active:scale-[0.98] transition-[background-color,border-color,color,transform] ${
                activeTab === 'settings'
                  ? 'bg-accent-red text-white shadow-[0_0_20px_rgba(225,29,72,0.25)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings size={17} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('watchlist')}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold active:scale-[0.98] transition-[background-color,border-color,color,transform] ${
                activeTab === 'watchlist'
                  ? 'bg-accent-red text-white shadow-[0_0_20px_rgba(225,29,72,0.25)]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Bookmark size={17} />
              <span>My Watchlist</span>
            </button>
          </nav>
        </div>

        {/* Full-Viewport Two-Column Workspace */}
        <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start">
          {/* Desktop Sticky Sidebar Rail */}
          <aside className="hidden lg:flex lg:flex-col lg:w-72 xl:w-80 shrink-0 lg:sticky lg:top-28 space-y-4">
            <div className="glass-acrylic rounded-2xl p-6 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-bg-tertiary flex items-center justify-center overflow-hidden border-2 border-accent-red/40 mb-4 shadow-[0_0_24px_rgba(225,29,72,0.2)]">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-white text-3xl">{user.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white truncate w-full">{user.name}</h2>
              <p className="text-zinc-400 text-sm truncate w-full mt-0.5">{user.email}</p>
            </div>

            <nav aria-label="Account navigation" className="glass-acrylic rounded-2xl p-2.5 space-y-1.5">
              <button
                type="button"
                onClick={() => handleTabChange('settings')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold active:scale-[0.98] transition-[background-color,border-color,color,transform] w-full ${
                  activeTab === 'settings'
                    ? 'bg-accent-red text-white shadow-[0_0_20px_rgba(225,29,72,0.25)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Settings size={18} />
                <span>Account Settings</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('watchlist')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold active:scale-[0.98] transition-[background-color,border-color,color,transform] w-full ${
                  activeTab === 'watchlist'
                    ? 'bg-accent-red text-white shadow-[0_0_20px_rgba(225,29,72,0.25)]'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Bookmark size={18} />
                <span>My Watchlist</span>
              </button>

              <div className="h-px w-full bg-white/10 my-2" />

              <button
                type="button"
                onClick={() => { logout(); router.push('/'); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-accent-red-light hover:text-white hover:bg-accent-red/15 active:scale-[0.98] transition-[background-color,border-color,color,transform] w-full"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </nav>
          </aside>

          {/* Main Content Workspace */}
          <main className="flex-1 min-w-0 w-full">
            <div className="glass-acrylic rounded-2xl p-4 sm:p-8 lg:p-10 min-h-0 lg:min-h-[540px]">
              {activeTab === 'settings' && <ProfileSettings />}
              {activeTab === 'watchlist' && <WatchlistGrid />}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileDashboard />
    </Suspense>
  );
}
