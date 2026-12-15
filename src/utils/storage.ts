import type { EmbrUserState } from '../types/embr';
import { toLocalDateKey } from './gamification';

const STORAGE_KEY = 'embr_practice_state_v1';

export function createDefaultState(): EmbrUserState {
  return {
    version: 1,
    onboarded: false,
    selectedSoftware: ['photoshop', 'after-effects'],
    startDateIso: toLocalDateKey(new Date()),
    activeBlockBySoftware: {
      photoshop: 'ps-block-1',
      'after-effects': 'ae-block-1',
    },
    completions: {},
    weeklyCompletions: {},
    checkInDates: [],
    resourceRatings: {},
    bonusLog: [],
    reminderTime: '18:00',
    notificationsEnabled: false,
  };
}

/**
 * Clean local persistence adapter.
 * Keeping read/write isolated here allows swapping in a backend or IndexedDB sync later
 * without changing any React components.
 */
export function loadUserState(): EmbrUserState {
  if (typeof window === 'undefined') {
    return createDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<EmbrUserState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      activeBlockBySoftware: {
        ...defaults.activeBlockBySoftware,
        ...(parsed.activeBlockBySoftware || {}),
      },
      completions: parsed.completions || {},
      weeklyCompletions: parsed.weeklyCompletions || {},
      checkInDates: Array.isArray(parsed.checkInDates) ? parsed.checkInDates : [],
      resourceRatings: parsed.resourceRatings || {},
      bonusLog: Array.isArray(parsed.bonusLog) ? parsed.bonusLog : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveUserState(state: EmbrUserState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearUserState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

/**
 * Compresses an uploaded image file to a crisp, storage-friendly JPEG data URL
 * so multiple work screenshots fit comfortably inside local browser storage.
 */
export async function compressImageFileToDataUrl(file: File, maxDimension = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : '';
      if (!rawResult) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawResult);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          resolve(compressed.length < rawResult.length ? compressed : rawResult);
        } catch {
          resolve(rawResult);
        }
      };
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}
