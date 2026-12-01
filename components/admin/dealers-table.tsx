'use client'

import { useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { DataTable, type Column } from './data-table'
import { formatNaira } from '@/lib/utils/format'
import type { DealerSummary } from '@/types/dealers'
import { useT } from '@/components/i18n/locale-provider'

const LANG_LABELS: Record<string, string> = {
  en: 'EN',
  ha: 'HA',
  yo: 'YO',
  ig: 'IG',
}

export function DealersTable({ dealers }: { dealers: DealerSummary[] }) {
  const router = useRouter()
  const t = useT()

  const columns: Column<DealerSummary>[] = [
  {
    header: t('dealers.col.businessName'),
    cell: (r) => <span className="font-medium">{r.business_name}</span>,
  },
  {
    header: t('dealers.col.contact'),
    className: 'hidden md:table-cell',
    cell: (r) => (
      <div>
        <p className="text-sm">{r.contact_name}</p>
        <p className="text-xs text-slate-500">{r.phone}</p>
      </div>
    ),
  },
  {
    header: t('dealers.col.city'),
    cell: (r) => <span className="text-slate-600">{r.city}</span>,
  },
  {
    header: t('dealers.col.state'),
    className: 'hidden md:table-cell',
    cell: (r) => <span className="text-slate-600">{r.state}</span>,
  },
  {
    header: t('dealers.col.language'),
    className: 'hidden lg:table-cell',
    cell: (r) => (
      <Badge variant="outline" className="text-xs">
        {LANG_LABELS[r.preferred_language] ?? r.preferred_language.toUpperCase()}
      </Badge>
    ),
  },
  {
    header: t('dealers.col.servedBy'),
    className: 'hidden lg:table-cell',
    cell: (r) => (
      <Badge variant="secondary" className="font-mono text-xs">
        {r.served_by_warehouse_code}
      </Badge>
    ),
  },
  {
    header: t('dealers.col.activeShipments'),
    className: 'hidden text-right sm:table-cell',
    cell: (r) => (
      <span
        className={
          r.active_shipments_count > 0
            ? 'tabular-nums font-semibold'
            : 'tabular-nums text-slate-400'
        }
      >
        {r.active_shipments_count}
      </span>
    ),
  },
  {
    header: t('dealers.col.outstanding'),
    className: 'text-right',
    cell: (r) =>
      r.outstanding_balance_naira > 0 ? (
        <span className="tabular-nums font-semibold text-amber-600">
          {formatNaira(r.outstanding_balance_naira)}
        </span>
      ) : (
        <span className="tabular-nums text-slate-400">₦0</span>
      ),
  },
  ]

  return (
    <DataTable
      columns={columns}
      data={dealers}
      emptyMessage={t('dealers.empty')}
      onRowClick={(row) => router.push(`/dealers/${row.id}`)}
    />
  )
}
