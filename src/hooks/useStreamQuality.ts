'use client';

import { useCallback, useSyncExternalStore } from 'react';
import {
  detectDeviceStreamProfile,
  getSavedQualityPreference,
  saveQualityPreference,
  type DeviceStreamProfile,
  type QualityPreference,
  type StreamQuality,
} from '@/lib/stream-optimizer';

interface NetworkConnectionLike {
  addEventListener?: (type: 'change', listener: () => void) => void;
  removeEventListener?: (type: 'change', listener: () => void) => void;
}

const preferenceListeners = new Set<() => void>();

function subscribePreference(listener: () => void): () => void {
  preferenceListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    preferenceListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function getServerPreference(): QualityPreference {
  return 'auto';
}

let cachedProfile: DeviceStreamProfile | null = null;

function getClientProfile(): DeviceStreamProfile {
  if (!cachedProfile) {
    cachedProfile = detectDeviceStreamProfile();
  }
  return cachedProfile;
}

function getServerProfile(): DeviceStreamProfile | null {
  return null;
}

function subscribeProfile(listener: () => void): () => void {
  const handleChange = () => {
    cachedProfile = detectDeviceStreamProfile();
    listener();
  };

  const connection = (navigator as Navigator & { connection?: NetworkConnectionLike })
    .connection;
  connection?.addEventListener?.('change', handleChange);
  window.addEventListener('resize', handleChange);

  return () => {
    connection?.removeEventListener?.('change', handleChange);
    window.removeEventListener('resize', handleChange);
  };
}

export function useStreamQuality() {
  const preference = useSyncExternalStore(
    subscribePreference,
    getSavedQualityPreference,
    getServerPreference
  );
  const profile = useSyncExternalStore(
    subscribeProfile,
    getClientProfile,
    getServerProfile
  );

  const setPreference = useCallback((next: QualityPreference) => {
    saveQualityPreference(next);
    preferenceListeners.forEach((listener) => listener());
  }, []);

  const effectiveQuality: StreamQuality =
    preference === 'auto' ? (profile?.recommendedQuality ?? '1080') : preference;

  return {
    preference,
    setPreference,
    effectiveQuality,
    profile,
  };
}
