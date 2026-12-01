import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { PrintButton } from '@/components/admin/print-button'
import { getLoadingStatement } from '@/lib/db/loading-statement'
import { formatQty } from '@/lib/utils/format'
import { getLocale } from '@/lib/i18n/server'
import { createT } from '@/lib/i18n/translate'

type Props = {
  searchParams: Promise<{ ids?: string | string[] }>
}

// Who the statement is issued by — the header of every printed copy.
const ISSUER = 'Cedar Oasis Enterprise'
const BRAND = 'HUNGKEE MOTORCYCLE'

const NAVY = '#14283c'
const RED = '#b3202a'

// English keeps the en-GB day-month order the statement has always printed in.
const dateLocale = (locale: string) => (locale === 'zh' ? 'zh-CN' : 'en-GB')

const longDate = (day: string, locale: string) =>
  new Date(`${day}T12:00:00+01:00`).toLocaleDateString(dateLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  })

const shortDate = (day: string, locale: string) =>
  new Date(`${day}T12:00:00+01:00`).toLocaleDateString(dateLocale(locale), {
    day: 'numeric',
    month: 'short',
    timeZone: 'Africa/Lagos',
  })

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 mt-8 border-l-4 pl-2 font-serif text-xl" style={{ borderColor: RED, color: NAVY }}>
      {children}
    </h2>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-sm text-slate-900">{value}</p>
    </div>
  )
}

export default async function LoadingStatementPage({ searchParams }: Props) {
  const { ids } = await searchParams
  const idList = (Array.isArray(ids) ? ids.join(',') : ids ?? '').split(',').filter(Boolean)

  const statement = await getLoadingStatement(idList)
  if (!statement) notFound()

  const locale = await getLocale()
  const t = createT(locale)

  const { lines, allTransload, anyTransload, balance } = statement
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })

  const dates = [...new Set(lines.map((l) => l.date))]
  const destinations = [...new Set(lines.map((l) => l.destination))]
  const showDates = dates.length > 1
  const sameUnit = new Set(lines.map((l) => l.unit_label)).size === 1
  const total = lines.reduce((sum, l) => sum + l.quantity, 0)

  const title = t(allTransload ? 'shipments.statement.titleTransload' : 'shipments.statement.titleDispatch')
  const statementDate = dates.length === 1 ? dates[0] : today

  // One sentence per destination: "154 F1 (Motobi) units and 2 City 125 units transloaded to Kabiru / Kano."
  const sentences = destinations.map((dest) => {
    const parts = lines
      .filter((l) => l.destination === dest)
      .map((l) => {
        const quantity = formatQty(l.quantity, l.unit_label, locale)
        return l.color
          ? t('shipments.statement.linePartColor', { quantity, description: l.description, color: l.color })
          : t('shipments.statement.linePart', { quantity, description: l.description })
      })
    const items =
      parts.length <= 1
        ? parts.join('')
        : t('shipments.statement.listAnd', {
            head: parts.slice(0, -1).join(t('shipments.statement.listSeparator')),
            last: parts[parts.length - 1],
          })
    return t(allTransload ? 'shipments.statement.sentenceTransload' : 'shipments.statement.sentenceDispatch', {
      items,
      destination: dest,
    })
  })

  return (
    <div className="px-6 py-10 print:p-0">
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/shipments" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5" />
          {t('shipments.backToShipments')}
        </Link>
        <PrintButton />
      </div>

      <article
        className="mx-auto max-w-3xl bg-white px-10 py-12 text-slate-800 shadow-sm ring-1 ring-slate-200 print:max-w-none print:px-0 print:py-0 print:shadow-none print:ring-0"
        style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
      >
        <header className="flex items-end justify-between gap-4 border-b-[3px] pb-1" style={{ borderColor: RED }}>
          <p className="font-serif text-2xl" style={{ color: NAVY }}>{ISSUER}</p>
          <p className="text-[11px] tracking-[0.3em]" style={{ color: RED }}>{BRAND}</p>
        </header>

        <div className="mt-8 px-2">
          <h1 className="font-serif text-3xl" style={{ color: NAVY }}>{title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {allTransload
              ? t('shipments.statement.introTransload')
              : t('shipments.statement.introDispatch')}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-y border-slate-200 py-3">
          <Meta label={t('shipments.statement.statementDate')} value={longDate(statementDate, locale)} />
          <Meta
            label={t('shipments.statement.transaction')}
            value={
              dates.length === 1
                ? t(allTransload ? 'shipments.statement.transloadOf' : 'shipments.statement.dispatchOf', {
                    date: shortDate(dates[0], locale),
                  })
                : t(allTransload ? 'shipments.statement.transloadRange' : 'shipments.statement.dispatchRange', {
                    from: shortDate(dates[0], locale),
                    to: shortDate(dates[dates.length - 1], locale),
                  })
            }
          />
          <Meta
            label={t('common.destination')}
            value={
              destinations.length === 1
                ? destinations[0]
                : t('shipments.statement.destinationCount', { count: destinations.length })
            }
          />
        </div>

        <SectionTitle>
          {t(allTransload ? 'shipments.statement.detailsTransload' : 'shipments.statement.detailsDispatch')}
        </SectionTitle>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="text-left text-[10px] uppercase tracking-wide text-white" style={{ backgroundColor: NAVY }}>
              {showDates && <th className="px-3 py-2.5 font-semibold">{t('common.date')}</th>}
              <th className="px-3 py-2.5 font-semibold">{t('shipments.statement.description')}</th>
              <th className="px-3 py-2.5 font-semibold">{t('common.quantity')}</th>
              <th className="px-3 py-2.5 font-semibold">{t('common.destination')}</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i} className="border-b border-slate-200">
                {showDates && <td className="px-3 py-3">{shortDate(l.date, locale)}</td>}
                <td className="px-3 py-3">
                  {l.description}
                  {l.color ? ` — ${l.color}` : ''}
                </td>
                <td className="px-3 py-3 font-semibold tabular-nums">{formatQty(l.quantity, l.unit_label, locale)}</td>
                <td className="px-3 py-3">{l.destination}</td>
              </tr>
            ))}
            {lines.length > 1 && sameUnit && (
              <tr className="bg-slate-100 font-semibold">
                <td className="px-3 py-3 uppercase" colSpan={showDates ? 2 : 1}>{t('shipments.statement.total')}</td>
                <td className="px-3 py-3 tabular-nums">{formatQty(total, lines[0].unit_label, locale)}</td>
                <td />
              </tr>
            )}
          </tbody>
        </table>

        {balance.length > 0 && (
          <>
            <SectionTitle>{t('shipments.statement.balanceTitle', { date: longDate(today, locale) })}</SectionTitle>
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-white" style={{ backgroundColor: NAVY }}>
                  <th className="px-3 py-2.5 font-semibold">{t('shipments.statement.item')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('shipments.statement.balance')}</th>
                </tr>
              </thead>
              <tbody>
                {balance.map((b) => (
                  <tr key={b.display_name} className="border-b border-slate-200">
                    <td className="px-3 py-3">{b.display_name}</td>
                    <td className="px-3 py-3 font-semibold tabular-nums">{formatQty(b.quantity, b.unit_label, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500">
              {t('shipments.statement.balanceNote', { warehouse: statement.warehouse_name })}
            </p>
          </>
        )}

        <SectionTitle>{t('common.notes')}</SectionTitle>
        <div className="space-y-1 text-sm">
          {sentences.map((s, i) => (
            <p key={i}>
              {i === 0 && (
                <span className="font-semibold">
                  {t(allTransload ? 'shipments.statement.leadTransload' : 'shipments.statement.leadDispatch')}
                </span>
              )}
              {s}
            </p>
          ))}
          {allTransload && (
            <p className="text-slate-600">{t('shipments.statement.allTransloadNote')}</p>
          )}
          {anyTransload && !allTransload && (
            <p className="text-slate-600">{t('shipments.statement.someTransloadNote')}</p>
          )}
        </div>

        <p className="mt-6 border-l-4 border-t border-t-slate-200 pl-2 pt-3 text-xs text-slate-600" style={{ borderLeftColor: RED }}>
          <span className="font-semibold">{t('shipments.statement.recordCopy')}</span>{' '}
          {t(allTransload ? 'shipments.statement.recordTransload' : 'shipments.statement.recordDispatch', {
            count: dates.length,
          })}
        </p>
      </article>
    </div>
  )
}
