import { defaultLocale, type Locale } from './config';

const localeCache = new Map<string, Record<string, string>>();

export async function loadLocale(locale: Locale): Promise<Record<string, string>> {
  if (localeCache.has(locale)) return localeCache.get(locale)!;

  try {
    const mod = await import(`./locales/${locale}.json`);
    const data = mod.default as Record<string, string>;
    localeCache.set(locale, data);
    return data;
  } catch {
    if (locale !== defaultLocale) {
      return loadLocale(defaultLocale as Locale);
    }
    return {};
  }
}

export function t(messages: Record<string, string>, key: string, replacements?: Record<string, string>): string {
  let value = messages[key] ?? key;
  if (replacements) {
    for (const [k, v] of Object.entries(replacements)) {
      value = value.replaceAll(`{${k}}`, v);
    }
  }
  return value;
}
