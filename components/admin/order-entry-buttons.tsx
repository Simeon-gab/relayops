import Link from 'next/link'
import { ClipboardPaste, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { can } from '@/lib/auth/roles'
import { getT } from '@/lib/i18n/server'

/**
 * The two ways stock gets onto the system, side by side so neither is hidden:
 * typing a dealer order in by hand, or pasting the WhatsApp loading message.
 *
 * The manual button only shows for roles that can save an order, so the
 * partner never clicks into an "Unauthorized" error.
 */
export async function OrderEntryButtons({ role }: { role: string | null | undefined }) {
  const t = await getT()
  return (
    <div className="flex flex-wrap gap-2">
      {can(role, 'manage_orders') && (
        <Button asChild variant="outline">
          <Link href="/dealer-orders/new">
            <Plus className="mr-1.5 h-4 w-4" />
            {t('entry.newDealerOrder')}
          </Link>
        </Button>
      )}
      <Button asChild>
        <Link href="/shipments/load">
          <ClipboardPaste className="mr-1.5 h-4 w-4" />
          {t('entry.pasteWhatsApp')}
        </Link>
      </Button>
    </div>
  )
}
