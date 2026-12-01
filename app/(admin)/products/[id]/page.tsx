import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getProduct } from '@/lib/db/products'
import { getProductGallery } from '@/lib/db/product-gallery'
import { ProductGallery } from '@/components/admin/product-gallery'
import { CATEGORY_LABELS, formatQty } from '@/lib/utils/format'

type Props = {
  params: Promise<{ id: string }>
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) notFound()

  const images = await getProductGallery(product.id, product.image_path)

  const specs: { label: string; value: string | number | null }[] = [
    { label: 'SKU', value: product.sku_code },
    { label: 'Category', value: CATEGORY_LABELS[product.category] ?? product.category },
    { label: 'Counted in', value: `${product.unit_label}s` },
    { label: 'Color', value: product.color ?? '—' },
    { label: 'Engine', value: product.engine_size_cc ? `${product.engine_size_cc} cc` : 'N/A' },
    { label: 'Status', value: product.active ? 'Active' : 'Inactive' },
  ]

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to products
      </Link>

      <div className="mb-8 mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-words text-2xl font-semibold text-slate-900">
              {product.display_name}
            </h1>
            {!product.active && <Badge variant="secondary">Inactive</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono">{product.sku_code}</span> ·{' '}
            <span className="tabular-nums">{formatQty(product.total_stock, product.unit_label)}</span> total
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link href={`/products/${id}/edit`}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" />
            Edit
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Product photos. min-w-0 stops the thumbnail strip widening the page on phones. */}
        <div className="min-w-0 lg:col-span-1">
          <ProductGallery images={images} alt={product.display_name} />
        </div>

        {/* Specs + stock */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Specs grid */}
          <div className="rounded-xl border bg-white p-4 sm:p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Specifications
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
              {specs.map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Stock by warehouse */}
          <div className="rounded-xl border bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Stock by warehouse
            </h2>
            {product.stock_by_warehouse.length === 0 ? (
              <p className="text-sm text-slate-500">No stock at any warehouse.</p>
            ) : (
              <div className="divide-y">
                {product.stock_by_warehouse.map((s) => (
                  <div
                    key={s.warehouse_id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {s.warehouse_name}
                      </p>
                      <p className="text-xs text-slate-500">{s.warehouse_code}</p>
                    </div>
                    <span className="tabular-nums text-lg font-semibold text-slate-900">
                      {s.quantity}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-3">
                  <p className="text-sm font-medium text-slate-500">Total</p>
                  <span className="tabular-nums text-lg font-semibold text-slate-900">
                    {product.total_stock}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
