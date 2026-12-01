import { common } from './common'
import { containers } from './containers'
import { shipments } from './shipments'
import { ops } from './ops'

/**
 * Every message, merged into one flat table per language.
 *
 * English is the source of truth: each Chinese table is typed as
 * Record<keyof typeof en, string>, so adding an English key without its
 * Chinese twin is a compile error rather than a silent gap.
 */
export const messages = {
  en: { ...common.en, ...containers.en, ...shipments.en, ...ops.en },
  zh: { ...common.zh, ...containers.zh, ...shipments.zh, ...ops.zh },
}

export type MessageKey = keyof typeof messages.en
