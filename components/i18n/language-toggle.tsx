'use client'

import { useTransition } from 'react'
import { setLocale } from '@/app/actions/preferences'
import { useLocale } from '@/components/i18n/locale-provider'
import { LOCALES, type Locale } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'

const LABEL: Record<Locale, string> = { en: 'EN', zh: '中文' }
const FULL_NAME: Record<Locale, string> = { en: 'English', zh: '中文 (Chinese)' }

/**
 * One click between English and Chinese, from any page.
 *
 * Each language is always labelled in its own script, so whoever is looking
 * at the screen can find their way back whichever language it is in.
 */
export function LanguageToggle() {
  const current = useLocale()
  const [pending, startTransition] = useTransition()

  return (
    <div
      role="group"
      aria-label="Language / 语言"
      className={cn(
        'inline-flex shrink-0 items-center rounded-md border border-border bg-subtle p-0.5',
        pending && 'opacity-60'
      )}
    >
      {LOCALES.map((locale) => {
        const active = locale === current
        return (
          <button
            key={locale}
            type="button"
            lang={locale === 'zh' ? 'zh-CN' : 'en'}
            title={FULL_NAME[locale]}
            aria-pressed={active}
            disabled={pending || active}
            onClick={() => startTransition(() => setLocale(locale))}
            className={cn(
              'rounded px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {LABEL[locale]}
          </button>
        )
      })}
    </div>
  )
}
