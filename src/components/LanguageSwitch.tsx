'use client';

import { useLocale, setLocale } from '../i18n/use-locale';
import type { Locale } from '../i18n/locale';

const options: {
  value: Locale;
  short: string;
  label: Record<Locale, string>;
}[] = [
  {
    value: 'en',
    short: 'EN',
    label: { en: 'English', bi: '英语 (English)', zh: '纯英语' },
  },
  {
    value: 'bi',
    short: '中/EN',
    label: {
      en: 'Bilingual (Chinese / English)',
      bi: '中英双语 (Bilingual)',
      zh: '中英双语',
    },
  },
  {
    value: 'zh',
    short: '中文',
    label: { en: 'Chinese', bi: '纯中文 (Chinese)', zh: '纯中文' },
  },
];

const groupLabel: Record<Locale, string> = {
  en: 'Display language',
  bi: '界面语言 Display language',
  zh: '界面语言',
};

export function LanguageSwitch() {
  const locale = useLocale();
  return (
    <fieldset className="language-switch" aria-label={groupLabel[locale]}>
      {options.map(({ value, short, label }) => (
        <button
          key={value}
          type="button"
          aria-label={label[locale]}
          aria-pressed={locale === value}
          title={label[locale]}
          onClick={() => setLocale(value)}
        >
          {short}
        </button>
      ))}
    </fieldset>
  );
}
