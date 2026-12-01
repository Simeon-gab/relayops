'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, X } from 'lucide-react'
import { toast } from 'sonner'
import { placeDealerOrder } from '@/app/actions/dealer-portal-orders'
import { formatQty } from '@/lib/utils/format'
import { cn } from '@/lib/utils'

export interface OrderableProduct {
  id: string
  display_name: string
  color: string | null
  unit_label: string
  image_url: string | null
}

export interface OrderableGroup {
  title: string
  products: OrderableProduct[]
}

const MAX_QTY = 10_000

/** Dealers order in bulk — 50, 100, 180 — so the shortcuts add tens, not ones. */
const QUICK_ADD = [10, 50, 100]

/**
 * The dealer's order form: every product with a quantity next to it.
 *
 * Quantities are wholesale-sized, so each product gets a large number box to
 * type straight into (the phone opens its number pad) and +10 / +50 / +100
 * shortcuts: 180 is "+100, +50, +10, +10, +10" or just typed.
 *
 * No prices and no delivery address: pricing is agreed by the office and the
 * order goes to the dealer's own location.
 */
export function PlaceOrderForm({ groups }: { groups: OrderableGroup[] }) {
  const router = useRouter()
  const [qty, setQty] = useState<Record<string, number>>({})
  const [colours, setColours] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const products = useMemo(() => groups.flatMap((g) => g.products), [groups])
  const chosen = products.filter((p) => (qty[p.id] ?? 0) > 0)

  function set(id: string, value: number) {
    const clean = Number.isFinite(value) ? Math.max(0, Math.min(MAX_QTY, Math.floor(value))) : 0
    setQty((prev) => ({ ...prev, [id]: clean }))
    setError(null)
  }

  function submit() {
    if (chosen.length === 0) {
      setError('Enter a quantity for at least one product.')
      return
    }
    startTransition(async () => {
      const result = await placeDealerOrder({
        items: chosen.map((p) => ({ product_id: p.id, quantity: qty[p.id] })),
        colours,
        notes,
      })
      if (!result.success) {
        setError(result.error)
        return
      }
      toast.success('Order placed. The office has been notified.')
      router.push(`/portal/orders/${result.orderId}`)
      router.refresh()
    })
  }

  const fieldClass =
    'w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring'

  return (
    <div className="space-y-6 pb-28">
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {group.title}
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {group.products.map((p) => {
              const value = qty[p.id] ?? 0
              return (
                <li key={p.id} className={cn('px-3 py-3 sm:px-4', value > 0 && 'bg-brand-soft/40')}>
                  <div className="flex items-center gap-3">
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.image_url}
                        alt=""
                        loading="lazy"
                        className="h-12 w-12 shrink-0 rounded-md border border-border bg-white object-cover"
                      />
                    ) : (
                      <div className="h-12 w-12 shrink-0 rounded-md bg-muted" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{p.display_name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[p.color, `in ${p.unit_label}s`].filter(Boolean).join(' · ')}
                      </p>
                    </div>

                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={MAX_QTY}
                      step={1}
                      value={value === 0 ? '' : value}
                      placeholder="0"
                      disabled={pending}
                      onChange={(e) => set(p.id, Number(e.target.value))}
                      onFocus={(e) => e.target.select()}
                      aria-label={`Quantity of ${p.display_name}`}
                      className="h-12 w-24 shrink-0 rounded-lg border border-border bg-card px-2 text-center text-lg font-semibold tabular-nums text-foreground [appearance:textfield] placeholder:font-normal placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
                    {value > 0 && (
                      <button
                        type="button"
                        onClick={() => set(p.id, 0)}
                        disabled={pending}
                        className="mr-auto inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                      >
                        <X className="h-3.5 w-3.5" />
                        Clear
                      </button>
                    )}
                    {QUICK_ADD.map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => set(p.id, value + step)}
                        disabled={pending || value >= MAX_QTY}
                        aria-label={`Add ${step} ${p.display_name}`}
                        className="h-8 min-w-14 rounded-md border border-border bg-card px-2.5 text-xs font-semibold tabular-nums text-foreground transition-colors hover:bg-subtle disabled:opacity-40"
                      >
                        +{step}
                      </button>
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <section className="space-y-4">
        <div>
          <label htmlFor="order-colours" className="mb-2 block text-sm font-medium text-foreground">
            Colours <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="order-colours"
            type="text"
            maxLength={300}
            value={colours}
            disabled={pending}
            onChange={(e) => setColours(e.target.value)}
            placeholder="e.g. Crystal: 60 red, 40 black"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="order-notes" className="mb-2 block text-sm font-medium text-foreground">
            Extra note <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="order-notes"
            rows={3}
            maxLength={1000}
            value={notes}
            disabled={pending}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything else the office should know"
            className={fieldClass}
          />
        </div>
      </section>

      {/* Pinned summary + submit */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-4 py-3 backdrop-blur md:left-60">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1">
            {error ? (
              <p role="alert" className="text-sm text-status-danger">
                {error}
              </p>
            ) : chosen.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing added yet.</p>
            ) : (
              <p className="truncate text-sm text-foreground">
                {chosen.map((p) => `${formatQty(qty[p.id], p.unit_label)} ${p.display_name}`).join(', ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={pending || chosen.length === 0}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-deep px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-mid disabled:opacity-60"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {pending ? 'Placing…' : 'Place order'}
          </button>
        </div>
      </div>
    </div>
  )
}
