'use client'

import { useRouter } from 'next/navigation'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { DataTable, type Column } from './data-table'
import { StatusBadge } from './status-badge'
import { formatNairaCurrency } from '@/lib/utils/format'
import type {
  DealerActivity,
  DealerShipment,
  DealerPayment,
  DealerMessage,
  DealerOrder,
  DealerOrderSummaryItem,
} from '@/types/dealers'
import { intlLocale, type Locale } from '@/lib/i18n/config'
import type { TFunction } from '@/lib/i18n/translate'
import { useLocale, useT } from '@/components/i18n/locale-provider'

const LANG_LABELS: Record<string, string> = { en: 'EN', ha: 'HA', yo: 'YO', ig: 'IG' }

function formatDateIn(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(intlLocale(locale), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function timeAgo(iso: string, locale: Locale, t: TFunction): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  if (days === 0) return t('dealers.today')
  if (days === 1) return t('dealers.yesterday')
  if (days < 30) return t('time.daysAgo', { count: days })
  return new Date(iso).toLocaleDateString(intlLocale(locale), { day: 'numeric', month: 'short' })
}

function shortId(id: string): string {
  return id.slice(-8)
}

function formatOrderSummary(summary: DealerOrderSummaryItem[]): string {
  if (!summary.length) return '—'
  const parts = summary.slice(0, 3).map((i) => `${i.quantity}× ${i.sku_code}`)
  return summary.length > 3 ? parts.join(', ') + '…' : parts.join(', ')
}

export function DealerActivityTabs({ activity }: { activity: DealerActivity }) {
  const router = useRouter()
  const t = useT()
  const locale = useLocale()
  const formatDate = (iso: string) => formatDateIn(iso, locale)

  const shipmentColumns: Column<DealerShipment>[] = [
  {
    header: t('dealers.col.id'),
    cell: (r) => (
      <span className="font-mono text-xs text-slate-500">…{shortId(r.id)}</span>
    ),
  },
  {
    header: t('common.status'),
    cell: (r) => <StatusBadge status={r.status} />,
  },
  {
    header: t('dealers.col.dispatched'),
    cell: (r) => (
      <span className="text-slate-600">
        {r.dispatched_at ? formatDate(r.dispatched_at) : '—'}
      </span>
    ),
  },
  {
    header: t('dealers.col.total'),
    className: 'text-right',
    cell: (r) => (
      <span className="tabular-nums">
        {r.total_amount_naira != null ? formatNairaCurrency(r.total_amount_naira) : '—'}
      </span>
    ),
  },
  {
    header: t('dealers.col.paid'),
    className: 'text-right',
    cell: (r) => (
      <span className="tabular-nums">{formatNairaCurrency(r.amount_paid_naira)}</span>
    ),
  },
  {
    header: t('dealers.col.items'),
    className: 'text-right',
    cell: (r) => <span className="tabular-nums">{r.item_count}</span>,
  },
  ]

  const paymentColumns: Column<DealerPayment>[] = [
  {
    header: t('common.date'),
    cell: (r) => (
      <span className="text-slate-600">{formatDate(r.payment_date)}</span>
    ),
  },
  {
    header: t('dealers.col.amount'),
    cell: (r) => (
      <span className="tabular-nums font-semibold">
        {formatNairaCurrency(r.amount_naira)}
      </span>
    ),
  },
  {
    header: t('dealers.col.reference'),
    cell: (r) => (
      <span className="font-mono text-xs text-slate-500">
        {r.payment_reference ?? '—'}
      </span>
    ),
  },
  {
    header: t('dealers.col.shipment'),
    cell: (r) => (
      <span className="font-mono text-xs text-slate-500">
        {r.shipment_id ? `…${shortId(r.shipment_id)}` : '—'}
      </span>
    ),
  },
  ]

  const orderColumns: Column<DealerOrder>[] = [
    {
      header: t('common.date'),
      cell: (r) => (
        <span className="text-slate-600">{formatDate(r.requested_at)}</span>
      ),
    },
    {
      header: t('dealers.col.products'),
      cell: (r) => (
        <span className="font-mono text-xs text-slate-600">
          {formatOrderSummary(r.summary)}
        </span>
      ),
    },
    {
      header: t('common.status'),
      cell: (r) => <StatusBadge status={r.status} />,
    },
    {
      header: t('dealers.col.items'),
      className: 'text-right',
      cell: (r) => <span className="tabular-nums">{r.item_count}</span>,
    },
  ]

  return (
    <Tabs defaultValue="orders">
      <TabsList className="mb-4">
        <TabsTrigger value="orders">{t('dealers.tab.orders')}</TabsTrigger>
        <TabsTrigger value="shipments">{t('dealers.tab.shipments')}</TabsTrigger>
        <TabsTrigger value="payments">{t('dealers.tab.payments')}</TabsTrigger>
        <TabsTrigger value="messages">{t('dealers.tab.messages')}</TabsTrigger>
      </TabsList>

      <TabsContent value="orders">
        <div className="overflow-hidden rounded-xl border bg-white">
          <DataTable
            columns={orderColumns}
            data={activity.orders}
            emptyMessage={t('dealers.noOrders')}
            onRowClick={(r) => router.push(`/dealer-orders/${r.id}`)}
          />
        </div>
      </TabsContent>

      <TabsContent value="shipments">
        <div className="overflow-hidden rounded-xl border bg-white">
          <DataTable
            columns={shipmentColumns}
            data={activity.shipments}
            emptyMessage={t('dealers.noShipments')}
          />
        </div>
      </TabsContent>

      <TabsContent value="payments">
        <div className="overflow-hidden rounded-xl border bg-white">
          <DataTable
            columns={paymentColumns}
            data={activity.payments}
            emptyMessage={t('dealers.noPayments')}
          />
        </div>
      </TabsContent>

      <TabsContent value="messages">
        <div className="overflow-hidden rounded-xl border bg-white">
          {activity.messages.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {t('dealers.noMessages')}
            </p>
          ) : (
            <ul className="divide-y">
              {activity.messages.map((m: DealerMessage) => (
                <li key={m.id} className="flex gap-3 px-4 py-3">
                  <div className="mt-0.5 shrink-0">
                    {m.direction === 'inbound' ? (
                      <ArrowDownLeft className="h-4 w-4 text-blue-500" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {m.language && (
                        <Badge variant="outline" className="text-xs">
                          {LANG_LABELS[m.language] ?? m.language.toUpperCase()}
                        </Badge>
                      )}
                      {m.parsed_intent && (
                        <Badge variant="outline" className="text-xs text-slate-500">
                          {m.parsed_intent.replace(/_/g, ' ')}
                        </Badge>
                      )}
                      <span className="text-xs text-slate-400">{timeAgo(m.created_at, locale, t)}</span>
                    </div>
                    <p
                      className="mt-1 text-sm text-slate-700"
                      title={m.original_text}
                    >
                      {m.original_text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </TabsContent>
    </Tabs>
  )
}
