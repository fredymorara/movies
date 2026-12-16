/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  Save,
  User,
} from 'lucide-react';

export const ProfileSettings = () => {
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatarUrl: user?.avatarUrl || '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  if (!user) return null;

  const hasChanges =
    formData.name !== user.name ||
    formData.email !== user.email ||
    formData.avatarUrl !== (user.avatarUrl || '') ||
    formData.password.length > 0 ||
    formData.confirmPassword.length > 0;

  const passwordsMismatch = Boolean(
    formData.confirmPassword && formData.password !== formData.confirmPassword
  );

  const showPreviewImage = Boolean(formData.avatarUrl && failedAvatarUrl !== formData.avatarUrl);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setStatus({ type: null, message: '' });
  };

  const handleReset = () => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      avatarUrl: user.avatarUrl || '',
      password: '',
      confirmPassword: '',
    });
    setFailedAvatarUrl(null);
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
      setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    } else {
      setStatus({ type: 'error', message: result.error || 'Failed to update profile' });
    }

    setLoading(false);
  };

  const inputClassName =
    'w-full bg-bg-tertiary/80 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-accent-red focus-visible:ring-1 focus-visible:ring-accent-red transition-colors hover:border-white/25';

  return (
    <div className="animate-fade-in w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-white/10">
        <div>
          <h2 className="inline-flex items-center gap-2.5 text-2xl font-outfit font-bold text-white tracking-tight">
            <span className="h-5 w-1 rounded-full bg-accent-red shadow-[0_0_12px_rgba(225,29,72,0.65)]" aria-hidden="true" />
            <span>Account Settings</span>
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Update your personal details, avatar, and password.
          </p>
        </div>
      </div>

      {status.type && (
        <div
          role="status"
          className={`p-4 rounded-xl flex items-center gap-3 text-sm font-medium animate-fade-in ${
            status.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
              : 'bg-accent-red/10 text-accent-red-light border border-accent-red/30'
          }`}
        >
          {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <p>{status.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column: Profile & Contact */}
          <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/8">
              <h3 className="text-base font-outfit font-bold text-white">Profile &amp; Contact</h3>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Identity
              </span>
            </div>

            {/* Live Avatar Preview + URL */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-bg-tertiary border-2 border-white/15 flex items-center justify-center overflow-hidden shrink-0 shadow-lg">
                {showPreviewImage ? (
                  <img
                    src={formData.avatarUrl}
                    alt={formData.name || user.name}
                    onError={() => setFailedAvatarUrl(formData.avatarUrl)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-bold text-white text-xl">
                    {(formData.name || user.name).charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <label htmlFor="avatarUrl" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex justify-between">
                  <span>Avatar URL</span>
                  <span className="text-[11px] font-normal normal-case text-zinc-500">Optional</span>
                </label>
                <div className="relative">
                  <ImageIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="avatarUrl"
                    type="url"
                    name="avatarUrl"
                    value={formData.avatarUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/avatar.jpg"
                    className={inputClassName}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
                  Username
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={inputClassName}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Security & Password */}
          <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/8">
              <h3 className="text-base font-outfit font-bold text-white">Security</h3>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Password
              </span>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Leave password fields blank if you do not want to update your credentials.
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
                  New Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    className={`${inputClassName} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 active:scale-90 transition-all"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    minLength={6}
                    placeholder="Repeat new password"
                    className={`${inputClassName} pr-11 ${
                      passwordsMismatch ? 'border-accent-red/70 focus:border-accent-red' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 active:scale-90 transition-all"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordsMismatch && (
                  <p className="text-xs text-accent-red-light flex items-center gap-1.5 pt-1">
                    <AlertCircle size={13} />
                    <span>Passwords do not match</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <p className={`text-xs font-medium ${hasChanges ? 'text-amber-400' : 'text-zinc-500'}`}>
            {hasChanges ? 'You have unsaved changes' : 'All changes saved'}
          </p>

          <div className="flex items-center gap-3 ml-auto">
            {hasChanges && (
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all disabled:opacity-50"
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            )}

            <button
              type="submit"
              disabled={loading || !hasChanges || passwordsMismatch}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent-red hover:bg-accent-red-light text-white text-sm font-bold px-7 py-2.5 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(225,29,72,0.25)] hover:shadow-[0_0_28px_rgba(225,29,72,0.38)]"
            >
              {loading ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : (
                <Save className="w-4 h-4 transition-transform group-hover:scale-110" />
              )}
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
