import { intlLocale, type Locale } from '@/lib/i18n/config'
import { hasMessage, translate } from '@/lib/i18n/translate'

/** Compact format for totals/summaries: ₦2.6M, ₦420K, ₦320 */
export function formatNaira(amount: number): string {
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000
    const str = parseFloat(m.toFixed(1)).toString()
    return `₦${str}M`
  }
  if (amount >= 1_000) {
    return `₦${Math.round(amount / 1_000)}K`
  }
  return `₦${Math.round(amount)}`
}

/** Full comma-separated format for individual prices: ₦420,000 */
export function formatNairaCurrency(amount: number): string {
  return `₦${Math.round(amount).toLocaleString()}`
}

/**
 * Short relative time for activity lists: "just now", "3h ago", "12 Jun".
 *
 * Falls back to a date past a fortnight — "23d ago" is arithmetic nobody wants
 * to do, and by then the exact day matters more than the distance.
 */
export function timeAgo(iso: string, locale: Locale = 'en'): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000)
  if (mins < 1) return translate(locale, 'time.justNow')
  if (mins < 60) return translate(locale, 'time.minutesAgo', { count: mins })
  const hours = Math.floor(mins / 60)
  if (hours < 24) return translate(locale, 'time.hoursAgo', { count: hours })
  const days = Math.floor(hours / 24)
  if (days <= 14) return translate(locale, 'time.daysAgo', { count: days })
  return new Date(iso).toLocaleDateString(intlLocale(locale), { day: 'numeric', month: 'short' })
}

export const CATEGORY_LABELS: Record<string, string> = {
  motorcycle: 'Motorcycle',
  ebike: 'E-bike',
  spare_part: 'Spare part',
}

/** Product category in the chosen language; unknown categories pass through. */
export function categoryLabel(category: string, locale: Locale = 'en'): string {
  const key = `category.${category}`
  return hasMessage(key) ? translate(locale, key) : (CATEGORY_LABELS[category] ?? category)
}

/**
 * "80 units", "13 cartons", "1 piece" — products carry their own counting unit.
 * In Chinese the known units become measure words: "80 台", "13 箱", "1 件".
 */
export function formatQty(
  qty: number,
  unitLabel: string | null | undefined,
  locale: Locale = 'en'
): string {
  const unit = unitLabel || 'unit'
  if (locale !== 'en') {
    const key = `unit.${unit}`
    const word = hasMessage(key) ? translate(locale, key, { count: qty }) : unit
    return `${qty.toLocaleString()} ${word}`
  }
  return `${qty.toLocaleString()} ${qty === 1 ? unit : `${unit}s`}`
}
