import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import type { AiProposal, ProposalKind } from '@/lib/db/ai-proposals'
import { timeAgo } from '@/lib/utils/format'
import { getLocale } from '@/lib/i18n/server'
import { createT } from '@/lib/i18n/translate'
import type { MessageKey } from '@/lib/i18n/messages'

/**
 * The one interactive block on the MD and partner dashboards.
 *
 * Everything the agents produced overnight lands here as a single plain-English
 * line. The buttons go to the screen that already knows how to review that kind
 * of thing, rather than duplicating each review UI inline.
 */

const KIND_LABEL: Record<ProposalKind, MessageKey> = {
  container_allocation: 'queue.kind.container_allocation',
  order_from_message:   'queue.kind.order_from_message',
  payment_from_receipt: 'queue.kind.payment_from_receipt',
  dispatch_message:     'queue.kind.dispatch_message',
  next_container_load:  'queue.kind.next_container_load',
  stock_alert:          'queue.kind.stock_alert',
  overdue_alert:        'queue.kind.overdue_alert',
  credit_alert:         'queue.kind.credit_alert',
}

const KIND_TONE: Record<ProposalKind, string> = {
  container_allocation: 'bg-brand-soft text-brand-deep border-brand-deep/20',
  order_from_message:   'bg-blue-50 text-blue-700 border-blue-200',
  payment_from_receipt: 'bg-green-50 text-green-700 border-green-200',
  dispatch_message:     'bg-slate-50 text-slate-700 border-slate-200',
  next_container_load:  'bg-brand-soft text-brand-deep border-brand-deep/20',
  stock_alert:          'bg-amber-50 text-amber-700 border-amber-200',
  overdue_alert:        'bg-red-50 text-red-700 border-red-200',
  credit_alert:         'bg-red-50 text-red-700 border-red-200',
}

/**
 * Where a proposal is acted on. Reuses the review screens that already exist.
 *
 * Each branch has to match the subject the emitter actually recorded — a credit
 * alert is about a dealer, a stock alert about a product — or the queue's one
 * button lands on a page that cannot exist.
 */
function reviewHref(p: AiProposal): string {
  switch (p.kind) {
    case 'container_allocation':
      return p.subject_id ? `/containers/${p.subject_id}` : '/containers'
    case 'order_from_message':
    case 'dispatch_message':
      return p.subject_id ? `/messages/${p.subject_id}` : '/messages'
    case 'payment_from_receipt':
      return p.subject_id ? `/receipts/${p.subject_id}` : '/receipts'
    case 'overdue_alert':
      return p.subject_id ? `/shipments/${p.subject_id}` : '/shipments'
    case 'credit_alert':
      return p.subject_id ? `/dealers/${p.subject_id}` : '/dealers'
    case 'stock_alert':
      // The product page carries stock by warehouse, which is the question.
      return p.subject_id ? `/products/${p.subject_id}` : '/warehouses'
    case 'next_container_load':
      return '/containers/new'
  }
}

interface Props {
  proposals: AiProposal[]
  title?: string
  emptyMessage?: string
}

export async function DecisionQueue({ proposals, title, emptyMessage }: Props) {
  const locale = await getLocale()
  const t = createT(locale)

  if (proposals.length === 0) {
    return (
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
        <p className="text-sm text-muted-foreground">{emptyMessage ?? t('queue.empty')}</p>
      </div>
    )
  }

  return (
    <div className="mb-6 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-subtle px-5 py-3">
        <h2 className="text-sm font-semibold text-foreground">{title ?? t('queue.title')}</h2>
        <span className="rounded-full bg-brand-deep px-2 py-0.5 text-xs font-medium text-white">
          {proposals.length}
        </span>
      </div>

      <ul className="divide-y divide-border">
        {proposals.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${KIND_TONE[p.kind]}`}
                >
                  {t(KIND_LABEL[p.kind])}
                </span>
                {p.confidence !== null && (
                  <span className="text-xs text-muted-foreground">
                    {t('queue.sure', { percent: Math.round(p.confidence * 100) })}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">{timeAgo(p.created_at, locale)}</span>
              </div>
              <p className="mt-1.5 text-sm text-foreground">{p.summary}</p>
            </div>

            <Link
              href={reviewHref(p)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-subtle"
            >
              {t('common.review')}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
