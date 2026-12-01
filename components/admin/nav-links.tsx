'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Container,
  ClipboardList,
  Truck,
  ClipboardPaste,
  Warehouse,
  Bike,
  Users,
  Receipt,
  FileText,
  MessageSquare,
  Search,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { StaffRole } from '@/lib/auth/roles'
import { useT } from '@/components/i18n/locale-provider'
import type { MessageKey } from '@/lib/i18n/messages'

interface NavItem {
  label: MessageKey
  href: string
  icon: LucideIcon
  roles: readonly StaffRole[]
}

const ALL: readonly StaffRole[] = ['md', 'manager', 'partner']

/**
 * The nav is the main way each role's world is scoped. Nothing here is a
 * security boundary — that lives in RLS and the capability checks — this
 * just keeps each person's screen to what their job actually needs.
 *
 * The MD gets four items on purpose. The partner gets the physical chain
 * and no pricing.
 */
const navItems: NavItem[] = [
  { label: 'nav.dashboard',  href: '/dashboard',    icon: LayoutDashboard, roles: ALL },
  { label: 'nav.containers', href: '/containers',   icon: Container,       roles: ['manager', 'partner'] },
  { label: 'nav.orders',     href: '/dealer-orders', icon: ClipboardList,  roles: ['manager'] },
  { label: 'nav.pasteMessage', href: '/shipments/load', icon: ClipboardPaste, roles: ALL },
  { label: 'nav.shipments',  href: '/shipments',    icon: Truck,           roles: ['manager', 'partner'] },
  { label: 'nav.warehouses', href: '/warehouses',   icon: Warehouse,       roles: ['manager', 'partner'] },
  { label: 'nav.products',   href: '/products',     icon: Bike,            roles: ['manager'] },
  { label: 'nav.dealers',    href: '/dealers',      icon: Users,           roles: ['md', 'manager', 'partner'] },
  { label: 'nav.payments',   href: '/payments',     icon: Receipt,         roles: ['md', 'manager'] },
  { label: 'nav.receipts',   href: '/receipts',     icon: FileText,        roles: ['manager'] },
  { label: 'nav.messages',   href: '/messages',     icon: MessageSquare,   roles: ['manager'] },
  { label: 'nav.ask',        href: '/queries',      icon: Search,          roles: ALL },
]

export function navItemsForRole(role: StaffRole): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role))
}

interface NavLinksProps {
  role: StaffRole
  onNavigate?: () => void
}

export function NavLinks({ role, onNavigate }: NavLinksProps) {
  const pathname = usePathname()
  const t = useT()
  const items = navItemsForRole(role)
  // The most specific match wins, so /shipments/load lights up "Paste message", not "Shipments".
  const activeHref = items
    .filter(({ href }) => pathname === href || pathname.startsWith(href + '/'))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map(({ label, href, icon: Icon }) => {
        const isActive = href === activeHref
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-brand-soft text-brand-deep'
                : 'text-muted-foreground hover:bg-subtle hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {t(label)}
          </Link>
        )
      })}
    </nav>
  )
}
