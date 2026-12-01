'use client'

import { useState } from 'react'
import { Search, CornerDownLeft } from 'lucide-react'
import { useT } from '@/components/i18n/locale-provider'
import type { MessageKey } from '@/lib/i18n/messages'

const SAMPLE_CHIP_KEYS: MessageKey[] = [
  'ask.sample.stalledShipments',
  'ask.sample.paymentsThisMonth',
  'ask.sample.outstandingBalances',
  'ask.sample.lowStock',
  'ask.sample.pendingOrders',
  'ask.sample.newOrders',
]

interface Props {
  onSubmit: (question: string) => void
  loading: boolean
}

export function NLQueryInput({ onSubmit, loading }: Props) {
  const t = useT()
  const [question, setQuestion] = useState('')

  function submit(q: string) {
    const trimmed = q.trim()
    if (trimmed && !loading) onSubmit(trimmed)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      submit(question)
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
        <textarea
          rows={3}
          placeholder={t('ask.placeholder')}
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          className="w-full resize-none rounded-xl border border-border bg-white py-3 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_CHIP_KEYS.map(key => t(key)).map(chip => (
          <button
            key={chip}
            onClick={() => { setQuestion(chip); submit(chip) }}
            disabled={loading}
            className="rounded-full border border-border bg-white px-3 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => submit(question)}
          disabled={!question.trim() || loading}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
          {loading ? t('ask.running') : t('ask.run')}
        </button>
      </div>
    </div>
  )
}
