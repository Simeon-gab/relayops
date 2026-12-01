/**
 * Languages RelayOps can be shown in.
 *
 * The choice lives in a cookie, not the URL — links, bookmarks and the auth
 * proxy stay exactly as they are, and the language follows the browser the
 * same way the MD's "Full system" preference does (lib/auth/md-view.ts).
 */
export const LOCALES = ['en', 'zh'] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'
export const LOCALE_COOKIE = 'relayops-locale'

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'zh'
}

/** The BCP 47 tag to hand to Intl / toLocaleDateString for each language. */
export function intlLocale(locale: Locale): string {
  return locale === 'zh' ? 'zh-CN' : 'en-NG'
}
