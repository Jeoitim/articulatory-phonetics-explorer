export type Locale = 'en' | 'bi' | 'zh';

export const LOCALE_STORAGE_KEY = 'articulatory-locale';

export function normalizeLocale(
  value: string | null | undefined,
): Locale | null {
  if (value === 'en' || value === 'bi' || value === 'zh') return value;
  return null;
}

export function detectSystemLocale(
  languages?: readonly string[],
  language?: string,
): Locale {
  const primary = (languages && languages[0]) || language || '';
  return /^zh\b/i.test(primary) ? 'bi' : 'en';
}

export function resolveInitialLocale(opts?: {
  search?: string;
  stored?: string | null;
  languages?: readonly string[];
  language?: string;
}): Locale {
  if (opts?.search) {
    try {
      const fromQuery = normalizeLocale(
        new URLSearchParams(opts.search).get('lang'),
      );
      if (fromQuery) return fromQuery;
    } catch {
      // Ignore malformed query strings.
    }
  }
  const fromStorage = normalizeLocale(opts?.stored);
  if (fromStorage) return fromStorage;
  return detectSystemLocale(opts?.languages, opts?.language);
}

export function pickText(
  locale: Locale,
  text: { en: string; zh: string; bi?: string },
  sep = ' · ',
): string {
  if (locale === 'en') return text.en;
  if (locale === 'zh') return text.zh;
  if (text.bi !== undefined) return text.bi;
  return text.zh === text.en ? text.zh : `${text.zh}${sep}${text.en}`;
}

export function pickProse(
  locale: Locale,
  text: { en: string; zh: string },
): string {
  return locale === 'en' ? text.en : text.zh;
}

export function termParts(
  locale: Locale,
  zh: string,
  en: string,
): { primary: string; secondary?: string } {
  if (locale === 'en') return { primary: en };
  if (locale === 'zh') return { primary: zh };
  return { primary: zh, secondary: en };
}

export function pageTitleFor(locale: Locale): string {
  if (locale === 'en')
    return 'Articulatory · Interactive Articulatory Phonetics Lab';
  if (locale === 'zh') return '调音语音学实验室 · 交互式发音器官探索';
  return 'Articulatory · 交互式调音语音学实验室';
}
