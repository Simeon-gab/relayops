'use client'

import { useTransition } from 'react'
import { signOut } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { useT } from '@/components/i18n/locale-provider'

export function SignOutButton() {
  const [pending, startTransition] = useTransition()
  const t = useT()

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(() => signOut())}
    >
      {pending ? t('header.signingOut') : t('header.signOut')}
    </Button>
  )
}
