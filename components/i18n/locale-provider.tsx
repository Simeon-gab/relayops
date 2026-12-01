'use client'

import { createContext, useContext, useEffect, useMemo } from 'react'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { createT, statusLabel, type TFunction } from '@/lib/i18n/translate'

/**
 * Hands the chosen language to Client Components.
 *
 * The default is English, so a component that calls `useT()` outside the
 * provider (the dealer portal, the sign-in page) just renders in English.
 */
const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  // The root layout stays static with lang="en"; correct it once we know.
  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
  }, [locale])

  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export function useLocale(): Locale {
  return useContext(LocaleContext)
}

export function useT(): TFunction {
  const locale = useContext(LocaleContext)
  return useMemo(() => createT(locale), [locale])
}

/** `useStatusLabel()('in_transit')` → "In transit" / "运输中". */
export function useStatusLabel(): (status: string) => string {
  const locale = useContext(LocaleContext)
  return useMemo(() => (status: string) => statusLabel(locale, status), [locale])
}
