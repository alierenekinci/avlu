'use client'
import { Button, Dialog, DialogClose, Meter } from 'avlu-kit'
import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

export interface LimitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** "Müşteri sınırına ulaştın" */
  title: string
  usage: { label: string; value: number; max: number; detail: string; note?: ReactNode }
  /** Şimdiki plan ve önerilen planda aynı ölçü */
  change: { now: ReactNode; next: ReactNode }
  /** Önerilen planın fiyatı; bilinmiyorsa yazma */
  price?: ReactNode
  action: { label: string; onSelect: () => void }
  later?: string
}

/**
 * Plan sınırı dolunca. Ne kadar kullanıldığını, ne zaman yenileneceğini ve üst planda neyin değişeceğini söyler.
 * Yapılan iş kaybolmaz: pencereyi kapatan kullanıcı kaldığı yere döner.
 */
export function LimitDialog({ open, onOpenChange, title, usage, change, price, action, later = 'Daha sonra' }: LimitDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} footer={<><DialogClose render={<Button variant="soft" />}>{later}</DialogClose><Button onClick={action.onSelect}>{action.label}</Button></>}>
      <div className="space-y-5">
        <Meter {...usage} />
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-field bg-sunken px-4 py-3 text-small">
          <span className="text-ink-2">{change.now}</span><ArrowRight className="size-4 text-ink-2" aria-hidden /><span className="font-semibold">{change.next}</span>
        </p>
        {price && <p className="text-small text-ink-2">{price}</p>}
      </div>
    </Dialog>
  )
}
