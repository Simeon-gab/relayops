'use client'

import { useState, useTransition } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { updateShipmentStatus } from '@/app/actions/shipments'
import { useLocale, useStatusLabel, useT } from '@/components/i18n/locale-provider'
import type { MessageKey } from '@/lib/i18n/messages'

type ShipmentStatus = 'pending' | 'dispatched' | 'in_transit' | 'delivered' | 'cancelled'

interface ActionConfig {
  labelKey: MessageKey
  toStatus: ShipmentStatus
  variant: 'default' | 'outline' | 'destructive'
  requiresNotes: boolean
  confirmKey: MessageKey
  successKey: MessageKey
}

const ACTIONS: Record<ShipmentStatus, ActionConfig[]> = {
  pending: [
    {
      labelKey: 'shipments.action.dispatch',
      toStatus: 'dispatched',
      variant: 'default',
      requiresNotes: false,
      confirmKey: 'shipments.action.dispatchConfirm',
      successKey: 'shipments.action.dispatchDone',
    },
    {
      labelKey: 'common.cancel',
      toStatus: 'cancelled',
      variant: 'destructive',
      requiresNotes: true,
      confirmKey: 'shipments.action.cancelConfirm',
      successKey: 'shipments.action.cancelDone',
    },
  ],
  dispatched: [
    {
      labelKey: 'shipments.action.inTransit',
      toStatus: 'in_transit',
      variant: 'default',
      requiresNotes: false,
      confirmKey: 'shipments.action.inTransitConfirm',
      successKey: 'shipments.action.inTransitDone',
    },
    {
      labelKey: 'common.cancel',
      toStatus: 'cancelled',
      variant: 'destructive',
      requiresNotes: true,
      confirmKey: 'shipments.action.cancelConfirm',
      successKey: 'shipments.action.cancelDone',
    },
  ],
  in_transit: [
    {
      labelKey: 'shipments.action.delivered',
      toStatus: 'delivered',
      variant: 'default',
      requiresNotes: false,
      confirmKey: 'shipments.action.deliveredConfirm',
      successKey: 'shipments.action.deliveredDone',
    },
    {
      labelKey: 'common.cancel',
      toStatus: 'cancelled',
      variant: 'destructive',
      requiresNotes: true,
      confirmKey: 'shipments.action.cancelConfirm',
      successKey: 'shipments.action.cancelDone',
    },
  ],
  delivered: [
    {
      labelKey: 'shipments.action.revert',
      toStatus: 'in_transit',
      variant: 'outline',
      requiresNotes: false,
      confirmKey: 'shipments.action.revert',
      successKey: 'shipments.action.revertDone',
    },
  ],
  cancelled: [
    {
      labelKey: 'shipments.action.reopen',
      toStatus: 'pending',
      variant: 'outline',
      requiresNotes: false,
      confirmKey: 'shipments.action.reopen',
      successKey: 'shipments.action.reopenDone',
    },
  ],
}

interface Props {
  shipment: { id: string; status: string }
}

export function ShipmentStatusActions({ shipment }: Props) {
  const t = useT()
  const locale = useLocale()
  const statusLabel = useStatusLabel()
  const [isPending, startTransition] = useTransition()
  const [activeAction, setActiveAction] = useState<ActionConfig | null>(null)
  const [notes, setNotes] = useState('')
  const [notesError, setNotesError] = useState('')

  const actions = ACTIONS[shipment.status as ShipmentStatus] ?? []

  function openDialog(action: ActionConfig) {
    setActiveAction(action)
    setNotes('')
    setNotesError('')
  }

  function closeDialog() {
    if (isPending) return
    setActiveAction(null)
    setNotes('')
    setNotesError('')
  }

  function handleConfirm() {
    if (!activeAction) return
    if (activeAction.requiresNotes && !notes.trim()) {
      setNotesError(t('shipments.action.reasonRequired'))
      return
    }

    startTransition(async () => {
      const result = await updateShipmentStatus(
        shipment.id,
        activeAction.toStatus,
        notes.trim() || undefined
      )

      if (result.success) {
        let msg = t(activeAction.successKey)
        if (result.ordersAutoUpdated.length > 0) {
          const statuses = [...new Set(result.ordersAutoUpdated.map(o => o.newStatus))]
          const statusText =
            statuses.length === 1
              ? locale === 'en'
                ? statuses[0].replace(/_/g, ' ')
                : statusLabel(statuses[0])
              : t('shipments.action.fulfilledOrPartial')
          msg = t('shipments.action.doneWithOrders', {
            message: msg,
            count: result.ordersAutoUpdated.length,
            status: statusText,
          })
        }
        toast.success(msg)
        setActiveAction(null)
        setNotes('')
      } else {
        toast.error(t('shipments.action.couldNotUpdate', { error: result.error }))
        setActiveAction(null)
      }
    })
  }

  if (!actions.length) return null

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action.toStatus}
            variant={action.variant}
            size="sm"
            onClick={() => openDialog(action)}
            disabled={isPending}
          >
            {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : t(action.labelKey)}
          </Button>
        ))}
      </div>

      <Dialog open={activeAction !== null} onOpenChange={(open) => { if (!open) closeDialog() }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{activeAction ? t(activeAction.confirmKey) : null}</DialogTitle>
          </DialogHeader>

          <div className="space-y-1.5 py-2">
            <Label htmlFor="shipment-notes">
              {t('common.notes')}
              {activeAction?.requiresNotes ? (
                <span className="ml-0.5 text-red-500">*</span>
              ) : (
                <span className="ml-1 font-normal text-slate-400">{t('shipments.action.optional')}</span>
              )}
            </Label>
            <Textarea
              id="shipment-notes"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value)
                if (notesError) setNotesError('')
              }}
              placeholder={t('shipments.action.notesPlaceholder')}
              rows={3}
              disabled={isPending}
            />
            {notesError && (
              <p className="text-xs text-red-600">{notesError}</p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} disabled={isPending}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={activeAction?.variant === 'destructive' ? 'destructive' : 'default'}
              onClick={handleConfirm}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('shipments.action.processing')}
                </>
              ) : (
                activeAction && t(activeAction.confirmKey)
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
