export type StreamQuality = '480' | '720' | '1080' | '2160';
export type QualityPreference = 'auto' | StreamQuality;

export interface DeviceStreamProfile {
  recommendedQuality: StreamQuality;
  maxDisplayQuality: StreamQuality;
  networkCap: StreamQuality;
  hardwareCap: StreamQuality;
  isLowEndDevice: boolean;
  capReason: 'display' | 'network' | 'device' | 'data-saver' | 'optimal';
}

export const QUALITY_OPTIONS: ReadonlyArray<{
  value: QualityPreference;
  label: string;
}> = [
  { value: 'auto', label: 'Auto' },
  { value: '480', label: '480p' },
  { value: '720', label: '720p' },
  { value: '1080', label: '1080p' },
  { value: '2160', label: '4K' },
];

const QUALITY_ORDER: readonly StreamQuality[] = ['480', '720', '1080', '2160'];
const STORAGE_KEY = 'flic_nebula_quality';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
  addEventListener?: (type: 'change', listener: () => void) => void;
  removeEventListener?: (type: 'change', listener: () => void) => void;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInformationLike;
}

export function formatQualityLabel(q: StreamQuality): string {
  return q === '2160' ? '4K' : `${q}p`;
}

function minQuality(a: StreamQuality, b: StreamQuality): StreamQuality {
  return QUALITY_ORDER.indexOf(a) <= QUALITY_ORDER.indexOf(b) ? a : b;
}

export function detectDeviceStreamProfile(): DeviceStreamProfile {
  if (typeof window === 'undefined') {
    return {
      recommendedQuality: '1080',
      maxDisplayQuality: '1080',
      networkCap: '2160',
      hardwareCap: '2160',
      isLowEndDevice: false,
      capReason: 'optimal',
    };
  }

  const nav = navigator as NavigatorWithHints;

  // 1. Display cap (avoid streaming 4K on 1080p screens or small phones)
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const cssLong = Math.max(window.screen.width || 0, window.screen.height || 0);
  const cssShort = Math.min(window.screen.width || 0, window.screen.height || 0);
  const physLong = Math.round(cssLong * dpr);
  const physShort = Math.round(cssShort * dpr);

  let maxDisplayQuality: StreamQuality = '480';
  if (cssLong >= 1280 && physLong >= 2560 && physShort >= 1440) {
    maxDisplayQuality = '2160';
  } else if (physShort >= 900 || physLong >= 1600) {
    maxDisplayQuality = '1080';
  } else if (physShort >= 600 || physLong >= 1100) {
    maxDisplayQuality = '720';
  }

  // 2. Hardware cap (avoid lagging low- to mid-end phones/devices)
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined;
  const deviceMemory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  let hardwareCap: StreamQuality = '2160';
  let isLowEndDevice = false;

  if ((deviceMemory !== undefined && deviceMemory <= 2) || (cores !== undefined && cores <= 2)) {
    hardwareCap = '720';
    isLowEndDevice = true;
  } else if (
    isCoarsePointer &&
    ((deviceMemory !== undefined && deviceMemory <= 4) || (cores !== undefined && cores <= 4))
  ) {
    hardwareCap = '1080';
    isLowEndDevice = true;
  }

  // 3. Network cap (avoid buffering on slow connections or Data Saver)
  const connection = nav.connection;
  const saveData = connection?.saveData === true;
  const effectiveType = connection?.effectiveType;
  const downlink = typeof connection?.downlink === 'number' ? connection.downlink : undefined;

  let networkCap: StreamQuality = '2160';
  if (saveData || effectiveType === 'slow-2g' || effectiveType === '2g') {
    networkCap = '480';
  } else if (effectiveType === '3g' || (downlink !== undefined && downlink > 0 && downlink < 3)) {
    networkCap = '480';
  } else if (downlink !== undefined && downlink > 0 && downlink < 6) {
    networkCap = '720';
  } else if (downlink !== undefined && downlink > 0 && downlink < 18) {
    networkCap = '1080';
  }

  // Final recommended quality = strictest of display, hardware, and network
  const recommendedQuality = minQuality(minQuality(maxDisplayQuality, hardwareCap), networkCap);

  let capReason: DeviceStreamProfile['capReason'] = 'optimal';
  if (saveData) {
    capReason = 'data-saver';
  } else if (recommendedQuality === networkCap && networkCap !== '2160') {
    capReason = 'network';
  } else if (recommendedQuality === hardwareCap && hardwareCap !== '2160') {
    capReason = 'device';
  } else if (recommendedQuality === maxDisplayQuality && maxDisplayQuality !== '2160') {
    capReason = 'display';
  }

  return {
    recommendedQuality,
    maxDisplayQuality,
    networkCap,
    hardwareCap,
    isLowEndDevice,
    capReason,
  };
}

export function getSavedQualityPreference(): QualityPreference {
  if (typeof window === 'undefined') return 'auto';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (
      saved === 'auto' ||
      saved === '480' ||
      saved === '720' ||
      saved === '1080' ||
      saved === '2160'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access errors (private browsing / restricted storage)
  }
  return 'auto';
}

export function saveQualityPreference(pref: QualityPreference): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // Ignore storage access errors
  }
}
