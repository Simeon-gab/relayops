'use client'

import { useRouter } from 'next/navigation'
import { DataTable, type Column } from './data-table'
import { categoryLabel, formatQty } from '@/lib/utils/format'
import { useLocale, useT } from '@/components/i18n/locale-provider'
import type { WarehouseStockRow } from '@/types/warehouses'

export function WarehouseStockTable({ stock }: { stock: WarehouseStockRow[] }) {
  const router = useRouter()
  const t = useT()
  const locale = useLocale()

  const columns: Column<WarehouseStockRow>[] = [
  {
    header: t('warehouses.col.sku'),
    cell: (r) => (
      <span className="font-mono text-xs text-slate-600">{r.sku_code}</span>
    ),
  },
  {
    header: t('common.product'),
    cell: (r) => <span className="font-medium">{r.display_name}</span>,
  },
  {
    header: t('warehouses.col.category'),
    cell: (r) => (
      <span className="text-slate-600">{categoryLabel(r.category, locale)}</span>
    ),
  },
  {
    header: t('warehouses.col.color'),
    cell: (r) => (
      <span className="text-slate-600">{r.color ?? '—'}</span>
    ),
  },
  {
    header: t('common.quantity'),
    className: 'text-right',
    cell: (r) => (
      <span className="tabular-nums font-semibold">{formatQty(r.quantity, r.unit_label, locale)}</span>
    ),
  },
  ]

  return (
    <DataTable
      columns={columns}
      data={stock}
      emptyMessage={t('warehouses.stockEmpty')}
      onRowClick={(row) => router.push(`/products/${row.product_id}`)}
    />
  )
}
