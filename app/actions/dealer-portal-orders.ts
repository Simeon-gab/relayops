'use server'

import { createClient } from '@/lib/supabase/server'
import { Client } from 'pg'
import { revalidatePath } from 'next/cache'
import { notifyAllAdmins } from '@/lib/notifications'

/**
 * A dealer placing their own order from the portal.
 *
 * The staff version (createDealerOrder in dealer-orders.ts) takes a dealer_id
 * from the form. This one never does: the dealer is whoever is signed in, read
 * from their own users row, so one dealer cannot order in another's name.
 *
 * No prices are recorded. The dealer asks for quantities; pricing is agreed
 * and entered by the office, the same as an order taken over WhatsApp.
 */

const MAX_QTY_PER_LINE = 10_000
const MAX_NOTES = 1_000
const MAX_COLOURS = 300

export interface PlaceOrderItemInput {
  product_id: string
  quantity: number
}

export type PlaceDealerOrderResult =
  | { success: true; orderId: string }
  | { success: false; error: string }

export async function placeDealerOrder(input: {
  items: PlaceOrderItemInput[]
  colours?: string
  notes?: string
}): Promise<PlaceDealerOrderResult> {
  // ── 1. Who is ordering ─────────────────────────────────────────────────────
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Please sign in again.' }

  const { data: profile } = await supabase
    .from('users')
    .select('role, dealer_id')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'dealer') return { success: false, error: 'Unauthorized.' }

  const dealerId = profile.dealer_id as string | null
  if (!dealerId) return { success: false, error: 'No dealer profile linked to this account.' }

  const { data: dealer } = await supabase
    .from('dealers')
    .select('id, business_name, active')
    .eq('id', dealerId)
    .is('deleted_at', null)
    .single()

  if (!dealer || dealer.active === false) {
    return { success: false, error: 'This dealer account is not active. Please contact the office.' }
  }

  // ── 2. What they want ──────────────────────────────────────────────────────
  // Merge duplicate lines and drop empty ones rather than rejecting them.
  const wanted = new Map<string, number>()
  for (const item of input.items ?? []) {
    const qty = Number(item?.quantity)
    if (!item?.product_id || !Number.isInteger(qty) || qty < 1) continue
    wanted.set(item.product_id, (wanted.get(item.product_id) ?? 0) + qty)
  }

  if (wanted.size === 0) {
    return { success: false, error: 'Add a quantity to at least one product.' }
  }
  for (const qty of wanted.values()) {
    if (qty > MAX_QTY_PER_LINE) {
      return { success: false, error: `Quantity is too large (maximum ${MAX_QTY_PER_LINE.toLocaleString()} per product).` }
    }
  }

  // The order has one notes column, so the colour request leads it on its own
  // line where the office reads it first.
  const colours = input.colours?.trim().slice(0, MAX_COLOURS)
  const extra = input.notes?.trim().slice(0, MAX_NOTES)
  const notes = [colours ? `Colours: ${colours}` : null, extra || null].filter(Boolean).join('\n') || null

  // Only products a dealer is allowed to see (active ones) can be ordered.
  const productIds = [...wanted.keys()]
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id')
    .in('id', productIds)
    .eq('active', true)

  if (productsError) return { success: false, error: 'Could not check the products. Please try again.' }
  if ((products ?? []).length !== productIds.length) {
    return { success: false, error: 'One of the products is no longer available. Refresh and try again.' }
  }

  // ── 3. Save ────────────────────────────────────────────────────────────────
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })

  let orderId: string
  try {
    await client.connect()
    await client.query('BEGIN')

    const orderRes = await client.query(
      `INSERT INTO dealer_orders (dealer_id, status, requested_at, notes, source, source_message_id)
       VALUES ($1, 'pending', now(), $2, 'dealer_portal', NULL)
       RETURNING id`,
      [dealerId, notes]
    )
    orderId = orderRes.rows[0].id

    for (const [productId, quantity] of wanted) {
      await client.query(
        `INSERT INTO dealer_order_items
           (dealer_order_id, product_id, quantity_requested, quantity_fulfilled, unit_price_naira)
         VALUES ($1, $2, $3, 0, NULL)`,
        [orderId, productId, quantity]
      )
    }

    await client.query(
      `INSERT INTO audit_log (user_id, action, entity_type, entity_id, changes)
       VALUES ($1, 'dealer_order_created', 'dealer_order', $2, $3)`,
      [
        user.id,
        orderId,
        JSON.stringify({ dealer_id: dealerId, item_count: wanted.size, source: 'dealer_portal' }),
      ]
    )

    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('[dealer-portal-orders] place order failed:', err instanceof Error ? err.message : err)
    return { success: false, error: 'Your order could not be saved. Please try again.' }
  } finally {
    await client.end().catch(() => {})
  }

  // ── 4. Tell the office ─────────────────────────────────────────────────────
  revalidatePath('/portal')
  revalidatePath('/portal/orders')
  revalidatePath('/dealer-orders')
  revalidatePath('/dashboard')
  revalidatePath(`/dealers/${dealerId}`)

  const totalQty = [...wanted.values()].reduce((sum, q) => sum + q, 0)
  notifyAllAdmins({
    eventType: 'order_created',
    title: `New order from ${dealer.business_name ?? 'dealer'}`,
    description: `Placed on the dealer portal · ${wanted.size} ${wanted.size === 1 ? 'product' : 'products'} · ${totalQty} requested`,
    entityType: 'order',
    entityId: orderId,
  }).catch((err) => console.error('[notifications] broadcast failed:', err))

  return { success: true, orderId }
}
