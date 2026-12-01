import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { productImageUrl } from '@/lib/db/product-gallery'
import {
  PlaceOrderForm,
  type OrderableGroup,
  type OrderableProduct,
} from '@/components/dealer/place-order-form'

type ProductRow = {
  id: string
  display_name: string
  color: string | null
  category: string
  unit_label: string | null
  image_path: string | null
}

// Bikes first — that is what nearly every order is for.
const GROUPS: Array<{ title: string; categories: string[] }> = [
  { title: 'Motorcycles', categories: ['motorcycle', 'ebike'] },
  { title: 'Spare parts', categories: ['spare_part'] },
]

export default async function DealerNewOrderPage() {
  const supabase = await createClient()

  // RLS already limits a dealer to active products.
  const { data } = await supabase
    .from('products')
    .select('id, display_name, color, category, unit_label, image_path')
    .eq('active', true)
    .order('display_name')

  const rows = (data ?? []) as ProductRow[]

  const toProduct = (r: ProductRow): OrderableProduct => ({
    id: r.id,
    display_name: r.display_name,
    color: r.color?.trim() || null,
    unit_label: r.unit_label || 'unit',
    image_url: r.image_path ? productImageUrl(r.image_path) : null,
  })

  const known = new Set(GROUPS.flatMap((g) => g.categories))
  const groups: OrderableGroup[] = [
    ...GROUPS.map((g) => ({
      title: g.title,
      products: rows.filter((r) => g.categories.includes(r.category)).map(toProduct),
    })),
    { title: 'Other', products: rows.filter((r) => !known.has(r.category)).map(toProduct) },
  ].filter((g) => g.products.length > 0)

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 md:p-8">
      <Link
        href="/portal/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        My orders
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-heading">Place an order</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose how many of each product you want. The office confirms the order and arranges
          delivery.
        </p>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            There are no products to order right now. Please contact the office.
          </p>
        </div>
      ) : (
        <PlaceOrderForm groups={groups} />
      )}
    </div>
  )
}
