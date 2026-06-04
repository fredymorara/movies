'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { Settings, Bookmark, LogOut, Loader2 } from 'lucide-react';
import { ProfileSettings } from '@/components/ProfileSettings';
import { WatchlistGrid } from '@/components/WatchlistGrid';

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
    if (searchParams.get('tab')) {
      setActiveTab(searchParams.get('tab')!);
    }
  }, [searchParams]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <Loader2 className="w-10 h-10 text-accent-red animate-spin" />
      </div>
    );
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    router.replace(`/profile?tab=${tab}`, { scroll: false });
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 animate-fade-in">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-outfit font-black text-white mb-8 tracking-tight">
          My <span className="text-accent-red">Account</span>
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <div className="w-full md:w-64 flex-shrink-0 space-y-2">
            <div className="bg-[#111] border border-white/5 rounded-2xl p-6 mb-6 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden border-2 border-white/10 mb-4 shadow-xl">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-white text-3xl">{user.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <h2 className="text-xl font-bold text-white truncate w-full">{user.name}</h2>
              <p className="text-zinc-500 text-sm truncate w-full">{user.email}</p>
            </div>

            <nav className="flex flex-row md:flex-col overflow-x-auto md:overflow-visible gap-2 pb-2 md:pb-0 no-scrollbar">
              <button 
                onClick={() => handleTabChange('settings')}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl font-medium transition-colors whitespace-nowrap
                  ${activeTab === 'settings' 
                    ? 'bg-accent-red text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
              >
                <Settings size={20} /> Account Settings
              </button>
              <button 
                onClick={() => handleTabChange('watchlist')}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl font-medium transition-colors whitespace-nowrap
                  ${activeTab === 'watchlist' 
                    ? 'bg-accent-red text-white shadow-[0_0_20px_rgba(239,68,68,0.2)]' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
              >
                <Bookmark size={20} /> My Watchlist
              </button>
              
              <div className="hidden md:block h-px w-full bg-white/10 my-2"></div>
              
              <button 
                onClick={() => { logout(); router.push('/'); }}
                className="flex items-center gap-3 px-5 py-3 rounded-xl font-medium text-red-400 hover:bg-red-500/10 transition-colors whitespace-nowrap"
              >
                <LogOut size={20} /> Sign Out
              </button>
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            <div className="bg-[#111] border border-white/5 rounded-2xl p-6 md:p-10 shadow-2xl min-h-[500px]">
              {activeTab === 'settings' && <ProfileSettings />}
              {activeTab === 'watchlist' && <WatchlistGrid />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 text-accent-red animate-spin" /></div>}>
      <ProfileDashboard />
    </Suspense>
  );
}
