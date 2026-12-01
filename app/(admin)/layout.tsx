import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isStaff, type StaffRole } from '@/lib/auth/roles'
import { readMdFullView } from '@/lib/auth/md-view'
import { MdViewToggle } from '@/components/admin/md-view-toggle'
import { SignOutButton } from '@/components/shared/sign-out-button'
import { NavLinks } from '@/components/admin/nav-links'
import { MobileNav } from '@/components/admin/mobile-nav'
import { NotificationsBell } from '@/components/admin/notifications-bell'
import { Toaster } from '@/components/ui/sonner'
import { getLocale } from '@/lib/i18n/server'
import { LocaleProvider } from '@/components/i18n/locale-provider'
import { LanguageToggle } from '@/components/i18n/language-toggle'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/sign-in')
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role, display_name')
    .eq('id', user.id)
    .single()

  if (!profile?.role) {
    redirect('/sign-in?error=no_role')
  }

  if (profile.role === 'dealer') {
    redirect('/portal')
  }

  if (!isStaff(profile.role)) {
    redirect('/sign-in?error=invalid_role')
  }

  const role = profile.role

  // The MD can opt into the manager's sidebar. It is a display preference:
  // the md role already holds every manager permission (lib/auth/roles.ts).
  const mdFullView = role === 'md' && (await readMdFullView())
  const navRole: StaffRole = mdFullView ? 'manager' : role

  const locale = await getLocale()

  return (
    <LocaleProvider locale={locale}>
    <div className="flex h-screen overflow-hidden bg-background print:block print:h-auto print:overflow-visible print:bg-white">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card md:flex print:hidden">
        <div className="border-b border-border px-5 py-4">
          <span className="text-base font-bold tracking-tight text-brand-deep">RelayOps</span>
        </div>

        <div className="flex-1 overflow-auto px-3 py-3">
          <NavLinks role={navRole} />
        </div>

        <div className="border-t border-border px-4 py-3">
          <p className="text-xs text-muted-foreground">v0.1.0 · development</p>
        </div>
      </aside>

      {/* Main column: topbar + scrollable content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        <header className="flex h-16 shrink-0 items-center border-b border-border bg-card px-4 print:hidden">
          <MobileNav role={navRole} />
          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            {role === 'md' && (
              <>
                <MdViewToggle enabled={mdFullView} />
                <div className="mx-1 hidden h-4 w-px bg-border sm:block" />
              </>
            )}
            <LanguageToggle />
            <div className="mx-1 hidden h-4 w-px bg-border sm:block" />
            <NotificationsBell />
            <div className="mx-1 hidden h-4 w-px bg-border sm:block" />
            <span className="hidden max-w-[38vw] truncate text-sm text-muted-foreground sm:inline">
              {user.email}
            </span>
            <SignOutButton />
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-background print:overflow-visible print:bg-white">
          {children}
        </main>
      </div>

      <Toaster position="bottom-right" richColors />
    </div>
    </LocaleProvider>
  )
}
