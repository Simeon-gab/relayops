'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/components/i18n/locale-provider'

/** Opens the browser's print dialog — "Save as PDF" there gives the soft copy. */
export function PrintButton({ label }: { label?: string }) {
  const t = useT()
  return (
    <Button onClick={() => window.print()}>
      <Printer className="mr-1.5 h-4 w-4" />
      {label ?? t('common.print')}
    </Button>
  )
}
