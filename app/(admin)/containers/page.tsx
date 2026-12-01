import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/admin/page-header'
import { getContainers } from '@/lib/db/containers'
import { ContainersTable } from '@/components/admin/containers-table'
import { getT } from '@/lib/i18n/server'

export default async function ContainersPage() {
  const containers = await getContainers()
  const t = await getT()

  return (
    <div className="px-6 py-10">
      <PageHeader
        title={t('containers.title')}
        subtitle={t('containers.list.subtitle')}
        actions={
          <Button asChild>
            <Link href="/containers/new">
              <Plus className="mr-1.5 h-4 w-4" />
              {t('containers.list.new')}
            </Link>
          </Button>
        }
      />

      <div className="overflow-hidden rounded-xl border bg-white">
        <ContainersTable containers={containers} />
      </div>
    </div>
  )
}
