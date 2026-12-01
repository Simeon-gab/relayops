import { cookies } from 'next/headers'
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from './config'
import { createT, type TFunction } from './translate'

/**
 * Language for the current request, for Server Components and server actions.
 * Client Components use `useT()` / `useLocale()` from components/i18n instead.
 */
export async function getLocale(): Promise<Locale> {
  const store = await cookies()
  const value = store.get(LOCALE_COOKIE)?.value
  return isLocale(value) ? value : DEFAULT_LOCALE
}

export async function getT(): Promise<TFunction> {
  return createT(await getLocale())
}
