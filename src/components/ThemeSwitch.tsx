'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useLocale } from '../i18n/use-locale';
import type { Locale } from '../i18n/locale';

const storageKey = 'articulatory-theme';
type Theme = 'light' | 'dark' | 'system';
const options = [
  {
    value: 'light',
    label: { en: 'Light mode', bi: '浅色模式', zh: '浅色模式' },
    Icon: Sun,
  },
  {
    value: 'dark',
    label: { en: 'Dark mode', bi: '暗色模式', zh: '暗色模式' },
    Icon: Moon,
  },
  {
    value: 'system',
    label: { en: 'Follow system', bi: '跟随系统', zh: '跟随系统' },
    Icon: Monitor,
  },
] as const;

const groupLabel: Record<Locale, string> = {
  en: 'Color theme',
  bi: '外观主题',
  zh: '外观主题',
};

function normalize(value: string | null | undefined): Theme {
  return value === 'light' || value === 'dark' ? value : 'system';
}

function subscribe(notify: () => void) {
  function sync(event: StorageEvent) {
    if (event.key !== storageKey && event.key !== null) return;
    document.documentElement.dataset.theme = normalize(event.newValue);
    notify();
  }
  window.addEventListener('storage', sync);
  window.addEventListener('theme-change', notify);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener('theme-change', notify);
  };
}

function select(value: Theme) {
  document.documentElement.dataset.theme = value;
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    // Theme switching still works when storage is unavailable.
  }
  window.dispatchEvent(new Event('theme-change'));
}

export function ThemeSwitch() {
  const locale = useLocale();
  const theme = useSyncExternalStore(
    subscribe,
    () => normalize(document.documentElement.dataset.theme),
    () => 'system' as Theme,
  );

  return (
    <fieldset className="theme-switch" aria-label={groupLabel[locale]}>
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label[locale]}
          aria-pressed={theme === value}
          title={label[locale]}
          onClick={() => select(value)}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </fieldset>
  );
}
