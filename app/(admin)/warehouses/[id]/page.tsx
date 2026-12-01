import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { getPartnerDeliveries, getWarehouse, getWarehouseStock } from '@/lib/db/warehouses'
import { WarehouseStockTable } from '@/components/admin/warehouse-stock-table'
import { StatusBadge } from '@/components/admin/status-badge'
import { formatQty } from '@/lib/utils/format'
import { intlLocale, type Locale } from '@/lib/i18n/config'
import { getLocale } from '@/lib/i18n/server'
import { createT, type TFunction } from '@/lib/i18n/translate'
import type { PartnerDelivery } from '@/types/warehouses'

type Props = {
  params: Promise<{ id: string }>
}

export default async function WarehouseDetailPage({ params }: Props) {
  const { id } = await params

  const warehouse = await getWarehouse(id)
  if (!warehouse) notFound()

  const locale = await getLocale()
  const t = createT(locale)

  if (warehouse.partner_dealer_id) {
    const deliveries = await getPartnerDeliveries(id)
    // The sentence wraps a link, so split the template around its {name} slot.
    const [ownedBefore, ownedAfter = ''] = t('warehouses.ownedByDetail').split('{name}')
    return (
      <div className="px-6 py-10">
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{warehouse.name}</h1>
            <Badge variant="outline">
              {t('warehouses.partnerBadge', {
                name: warehouse.partner_dealer_name ?? t('warehouses.partnerFallback'),
              })}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {warehouse.city}, {warehouse.state} · {ownedBefore}
            <Link href={`/dealers/${warehouse.partner_dealer_id}`} className="underline underline-offset-2">
              {warehouse.partner_dealer_name ?? t('warehouses.thePartner')}
            </Link>
            {ownedAfter}
          </p>
        </div>

        {deliveries.length === 0 ? (
          <p className="rounded-xl border bg-white p-6 text-sm text-slate-500">{t('warehouses.nothingDelivered')}</p>
        ) : (
          <div className="space-y-4">
            {deliveries.map((d) => (
              <DeliveryCard key={d.shipment_id} delivery={d} locale={locale} t={t} />
            ))}
          </div>
        )}
      </div>
    )
  }

  const stock = await getWarehouseStock(id)

  return (
    <div className="px-6 py-10">
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">
            {warehouse.name}
          </h1>
          {warehouse.is_import_base && (
            <Badge variant="secondary">{t('warehouses.importBase')}</Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {warehouse.city}, {warehouse.state} ·{' '}
          <span className="tabular-nums">
            {t('warehouses.motorcyclesCount', { count: warehouse.total_units })}
          </span>
          {warehouse.spare_part_lines.length > 0 && (
            <>
              {' '}·{' '}
              {t('warehouses.sparePartsInline', {
                list: warehouse.spare_part_lines
                  .map((p) => `${formatQty(p.quantity, p.unit_label, locale)} ${p.display_name.toLowerCase()}`)
                  .join(t('warehouses.listSeparator')),
              })}
            </>
          )}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white">
        <WarehouseStockTable stock={stock} />
      </div>
    </div>
  )
}

function DeliveryCard({
  delivery,
  locale,
  t,
}: {
  delivery: PartnerDelivery
  locale: Locale
  t: TFunction
}) {
  const date = new Date(delivery.dispatched_at ?? delivery.created_at).toLocaleDateString(intlLocale(locale), {
    day: 'numeric', month: 'short', year: 'numeric',
  })
  const bikes = delivery.items.filter((i) => i.category !== 'spare_part')
  const parts = delivery.items.filter((i) => i.category === 'spare_part')

  return (
    <div className="rounded-xl border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3">
        <Link href={`/shipments/${delivery.shipment_id}`} className="font-medium text-slate-900 hover:underline">
          {date}
        </Link>
        <StatusBadge status={delivery.status} />
      </div>
      <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
        <ItemGroup title={t('warehouses.group.motorcycles')} items={bikes} locale={locale} />
        <ItemGroup title={t('warehouses.group.spareParts')} items={parts} locale={locale} />
      </div>
      {delivery.notes && <p className="border-t px-5 py-3 text-xs text-slate-500">{delivery.notes}</p>}
    </div>
  )
}

function ItemGroup({
  title,
  items,
  locale,
}: {
  title: string
  items: PartnerDelivery['items']
  locale: Locale
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">{title}</p>
      {items.length === 0 ? (
        <p className="text-sm text-slate-400">—</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {items.map((i, idx) => (
            <li key={idx} className="flex justify-between gap-4">
              <span>
                {i.display_name}
                {i.color && <span className="text-slate-500"> · {i.color}</span>}
              </span>
              <span className="tabular-nums font-medium">{formatQty(i.quantity, i.unit_label, locale)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
