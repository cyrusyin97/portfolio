import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/** `zh` is Traditional Chinese (Taiwan usage); `zhHans` is Simplified Chinese (Mainland usage). */
export type Locale = 'en' | 'zh' | 'zhHans';

/** A piece of copy in every supported locale. All are required, so nothing ships half-translated. */
export type L = Readonly<Record<Locale, string>>;

/** The switcher's order, its short labels and the matching BCP 47 tags for `<html lang>`. */
export const LOCALES: readonly { id: Locale; short: string; name: string; tag: string }[] = [
  { id: 'en', short: 'EN', name: 'English', tag: 'en' },
  { id: 'zh', short: '繁', name: '繁體中文', tag: 'zh-Hant' },
  { id: 'zhHans', short: '简', name: '简体中文', tag: 'zh-Hans' },
];

interface I18n {
  locale: Locale;
  setLocale: (next: Locale) => void;
  /** Resolve a localized value for the active locale. */
  l: (pair: L) => string;
}

const STORAGE_KEY = 'portfolio.locale';
const I18nContext = createContext<I18n | null>(null);

function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'zh' || value === 'zhHans';
}

/**
 * Map a language tag to a locale. Simplified: zh-Hans*, zh-CN, zh-SG, zh-MY.
 * Any other Chinese tag (zh-Hant, zh-TW, zh-HK, zh-MO, bare zh) is Traditional.
 */
export function localeFromTag(tag: string): Locale {
  const lower = tag.toLowerCase().replace(/_/g, '-');
  if (!lower.startsWith('zh')) return 'en';
  if (lower.includes('hans') || /^zh-(cn|sg|my)\b/.test(lower)) return 'zhHans';
  return 'zh';
}

/** Precedence: `?lang=` → saved choice → browser language. */
export function detectLocale(search: string, saved: string | null, languages: readonly string[]): Locale {
  const fromQuery = new URLSearchParams(search).get('lang');
  if (fromQuery) return localeFromTag(fromQuery);
  if (isLocale(saved)) return saved;
  const chinese = languages.find((tag) => tag.toLowerCase().startsWith('zh'));
  return chinese ? localeFromTag(chinese) : 'en';
}

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    detectLocale(window.location.search, readSaved(), navigator.languages ?? [navigator.language]),
  );

  useEffect(() => {
    document.documentElement.lang = LOCALES.find((entry) => entry.id === locale)?.tag ?? 'en';
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode: the choice simply lasts for this visit */
    }
  }, []);

  const value = useMemo<I18n>(() => ({ locale, setLocale, l: (pair) => pair[locale] }), [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
