'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Save, CheckCircle2, AlertCircle } from 'lucide-react';

export const ProfileSettings = () => {
  const { user, updateProfile } = useAuth();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatarUrl: user?.avatarUrl || '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error' | null, message: string}>({ type: null, message: '' });

  if (!user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setStatus({ type: null, message: '' });
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      setStatus({ type: 'error', message: 'Passwords do not match' });
      return;
    }

    setLoading(true);
    setStatus({ type: null, message: '' });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dataToUpdate: any = {};
    if (formData.name !== user.name) dataToUpdate.name = formData.name;
    if (formData.email !== user.email) dataToUpdate.email = formData.email;
    if (formData.avatarUrl !== (user.avatarUrl || '')) dataToUpdate.avatarUrl = formData.avatarUrl;
    if (formData.password) dataToUpdate.password = formData.password;

    if (Object.keys(dataToUpdate).length === 0) {
      setStatus({ type: 'success', message: 'No changes to save' });
      setLoading(false);
      return;
    }

    const result = await updateProfile(dataToUpdate);

    if (result.success) {
      setStatus({ type: 'success', message: 'Profile updated successfully' });
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } else {
      setStatus({ type: 'error', message: result.error || 'Failed to update profile' });
    }
    
    setLoading(false);
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="mb-8">
        <h2 className="text-2xl font-outfit font-bold text-white mb-2">Account Settings</h2>
        <p className="text-zinc-400">Update your personal details and how others see you on Flic Movies.</p>
      </div>

      {status.type && (
        <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 ${status.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <p className="font-medium">{status.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-lg font-bold text-white pb-2 border-b border-white/5">Public Profile</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-zinc-400 block">Username</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-red focus-visible:ring-1 focus-visible:ring-accent-red transition-all duration-300 hover:border-white/30"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="avatarUrl" className="text-sm font-medium text-zinc-400 flex justify-between">
                <span>Avatar URL</span>
                <span className="text-xs text-zinc-400">(Optional)</span>
              </label>
              <input
                id="avatarUrl"
                type="url"
                name="avatarUrl"
                value={formData.avatarUrl}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-red focus-visible:ring-1 focus-visible:ring-accent-red transition-all duration-300 hover:border-white/30"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-lg font-bold text-white pb-2 border-b border-white/5">Private Information</h3>
          
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-zinc-400 block">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-red/50 focus-visible:ring-1 focus-visible:ring-accent-red/50 transition-all duration-300 hover:border-white/20"
            />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <h3 className="text-lg font-bold text-white pb-2 border-b border-white/5">Change Password</h3>
          <p className="text-xs text-zinc-500 mb-4">Leave blank if you don&apos;t want to change your password.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-zinc-400 block">New Password</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                placeholder="••••••"
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-red focus-visible:ring-1 focus-visible:ring-accent-red transition-all duration-300 hover:border-white/30"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-zinc-400 block">Confirm New Password</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={6}
                placeholder="••••••"
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent-red focus-visible:ring-1 focus-visible:ring-accent-red transition-all duration-300 hover:border-white/30"
              />
            </div>
          </div>
        </div>

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="group bg-accent-red hover:bg-accent-red/90 text-white font-bold px-8 py-3 rounded-full transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(225,29,72,0.2)] hover:shadow-[0_0_30px_rgba(225,29,72,0.3)] hover:scale-105"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5 transition-transform group-hover:scale-110" />}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
