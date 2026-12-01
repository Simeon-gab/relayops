import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getStaffUser } from '@/lib/auth/roles'
import { OrderEntryButtons } from '@/components/admin/order-entry-buttons'
import { getShipments, getShipmentStatusCounts } from '@/lib/db/shipments'
import { ShipmentFilterBar } from '@/components/admin/shipment-filter-bar'
import { ShipmentsTable } from '@/components/admin/shipments-table'
import type { ShipmentFilters } from '@/types/shipments'
import { getT } from '@/lib/i18n/server'

type Props = {
  searchParams: Promise<{ status?: string; type?: string; search?: string }>
}

export default async function ShipmentsPage({ searchParams }: Props) {
  const { status, type, search } = await searchParams

  const filters: ShipmentFilters = {
    status: status ? [status] : undefined,
    type: (type as 'dealer' | 'transfer') || undefined,
    search: search || undefined,
  }

  const t = await getT()
  const db = await createClient()
  const [shipments, statusCounts, staff] = await Promise.all([
    getShipments(filters),
    getShipmentStatusCounts(),
    getStaffUser(db),
  ])

  const emptyMessage =
    status || type || search
      ? t('shipments.emptyFiltered')
      : t('shipments.emptyNone')

  return (
    <div className="px-6 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{t('shipments.title')}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {t('shipments.subtitle')}
          </p>
        </div>
        <OrderEntryButtons role={staff?.role} />
      </div>

      <div className="mb-6">
        <Suspense>
          <ShipmentFilterBar counts={statusCounts} />
        </Suspense>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <ShipmentsTable shipments={shipments} emptyMessage={emptyMessage} />
      </div>
    </div>
  )
}
