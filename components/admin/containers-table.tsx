'use client'

import { useRouter } from 'next/navigation'
import { DataTable, type Column } from './data-table'
import { StatusBadge } from './status-badge'
import { useLocale, useT } from '@/components/i18n/locale-provider'
import { intlLocale, type Locale } from '@/lib/i18n/config'
import type { TFunction } from '@/lib/i18n/translate'
import type { ContainerSummary } from '@/types/containers'

function formatArrived(dateStr: string, t: TFunction, locale: Locale): string {
  const date = new Date(dateStr)
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays === 0) return t('containers.arrived.today')
  if (diffDays === 1) return t('containers.arrived.yesterday')
  if (diffDays <= 14) return t('time.daysAgo', { count: diffDays })
  return date.toLocaleDateString(intlLocale(locale), { day: 'numeric', month: 'short', year: 'numeric' })
}

function buildColumns(t: TFunction, locale: Locale): Column<ContainerSummary>[] {
  return [
  {
    header: t('containers.col.number'),
    cell: (r) => (
      <span className="font-mono text-sm font-medium">{r.container_number}</span>
    ),
  },
  {
    header: t('containers.col.arrived'),
    cell: (r) => (
      <span className="text-slate-600">{formatArrived(r.arrived_at, t, locale)}</span>
    ),
  },
  {
    header: t('common.status'),
    cell: (r) => <StatusBadge status={r.status} />,
  },
  {
    header: t('containers.col.skus'),
    className: 'hidden text-right sm:table-cell',
    cell: (r) => (
      <span className="tabular-nums text-slate-600">{r.sku_count}</span>
    ),
  },
  {
    header: t('containers.totalUnits'),
    className: 'hidden text-right sm:table-cell',
    cell: (r) => (
      <span className="tabular-nums font-semibold">{r.total_units}</span>
    ),
  },
  {
    header: t('common.notes'),
    className: 'hidden lg:table-cell',
    cell: (r) => (
      <span className="text-sm text-slate-500">
        {r.notes ? (r.notes.length > 60 ? r.notes.slice(0, 60) + '…' : r.notes) : '—'}
      </span>
    ),
  },
  ]
}

export function ContainersTable({ containers }: { containers: ContainerSummary[] }) {
  const router = useRouter()
  const t = useT()
  const locale = useLocale()
  const columns = buildColumns(t, locale)

  return (
    <DataTable
      columns={columns}
      data={containers}
      emptyMessage={t('containers.list.empty')}
      onRowClick={(row) => router.push(`/containers/${row.id}`)}
    />
  )
}
