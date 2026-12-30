'use client';

import { useSyncExternalStore } from 'react';
import {
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  pageTitleFor,
  resolveInitialLocale,
  type Locale,
} from './locale';

function readClientLocale(): Locale {
  if (typeof document === 'undefined') return 'en';
  const fromDataset = normalizeLocale(document.documentElement.dataset.locale);
  if (fromDataset) return fromDataset;
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    stored = null;
  }
  return resolveInitialLocale({
    search: typeof window !== 'undefined' ? window.location.search : '',
    stored,
    languages:
      typeof navigator !== 'undefined' ? navigator.languages : undefined,
    language: typeof navigator !== 'undefined' ? navigator.language : undefined,
  });
}

function applyLocaleToDocument(next: Locale) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.locale = next;
  document.documentElement.lang = next === 'en' ? 'en' : 'zh-CN';
  document.title = pageTitleFor(next);
}

function subscribe(notify: () => void) {
  function sync(event: StorageEvent) {
    if (event.key !== LOCALE_STORAGE_KEY && event.key !== null) return;
    const next =
      normalizeLocale(event.newValue) ??
      resolveInitialLocale({
        search: window.location.search,
        stored: event.newValue,
        languages: navigator.languages,
        language: navigator.language,
      });
    applyLocaleToDocument(next);
    notify();
  }
  window.addEventListener('storage', sync);
  window.addEventListener('locale-change', notify);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener('locale-change', notify);
  };
}

export function setLocale(next: Locale) {
  applyLocaleToDocument(next);
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // Switching locale still works when storage is unavailable.
  }
  window.dispatchEvent(new Event('locale-change'));
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, readClientLocale, () => 'en' as Locale);
}
