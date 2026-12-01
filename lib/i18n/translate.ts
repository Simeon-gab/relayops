import { messages, type MessageKey } from './messages'
import type { Locale } from './config'

export type TVars = Record<string, string | number>

/**
 * The translate function every screen uses: `t('containers.title')`.
 *
 * Templates support two things:
 *   {name}            — replaced with vars.name
 *   [[one|other]]     — picks "one" when vars.count === 1, otherwise "other".
 *                       English needs it ("1 container" / "2 containers");
 *                       Chinese templates simply don't use it.
 *
 * A key missing from the Chinese table falls back to English, so a screen
 * that is only partly translated never shows a blank or a raw key.
 */
export type TFunction = (key: MessageKey, vars?: TVars) => string

export function translate(locale: Locale, key: MessageKey, vars?: TVars): string {
  const table = messages[locale] as Partial<Record<MessageKey, string>>
  let text: string = table[key] ?? messages.en[key] ?? key

  if (vars) {
    if (typeof vars.count === 'number') {
      const one = vars.count === 1
      text = text.replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (_, a: string, b: string) =>
        one ? a : b
      )
    }
    text = text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match
    )
  }

  return text
}

export function createT(locale: Locale): TFunction {
  return (key, vars) => translate(locale, key, vars)
}

/** True when `key` is a real message key — for labels looked up from data. */
export function hasMessage(key: string): key is MessageKey {
  return key in messages.en
}

/**
 * Label for a database status value ("in_transit" → "In transit" / "运输中").
 * Unknown statuses fall back to the value with underscores removed.
 */
export function statusLabel(locale: Locale, status: string): string {
  const key = `status.${status}`
  if (hasMessage(key)) return translate(locale, key)
  const plain = status.replace(/_/g, ' ')
  return plain.charAt(0).toUpperCase() + plain.slice(1)
}
