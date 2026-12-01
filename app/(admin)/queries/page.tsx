'use client'

import { useState } from 'react'
import { NLQueryInput } from '@/components/admin/nl-query-input'
import { NLQueryResults } from '@/components/admin/nl-query-results'
import { executeNLQuery, type NLQueryResult } from '@/app/actions/nl-query'
import { useT } from '@/components/i18n/locale-provider'

export default function QueriesPage() {
  const t = useT()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<NLQueryResult | null>(null)

  async function handleQuery(question: string) {
    setLoading(true)
    setResult(null)
    const res = await executeNLQuery(question)
    setResult(res)
    setLoading(false)
  }

  return (
    <div className="px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">{t('ask.title')}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {t('ask.subtitle')}
        </p>
      </div>

      <div className="max-w-3xl space-y-6">
        <NLQueryInput onSubmit={handleQuery} loading={loading} />

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-foreground" />
            {t('ask.working')}
          </div>
        )}

        {result && !loading && <NLQueryResults result={result} />}
      </div>
    </div>
  )
}
