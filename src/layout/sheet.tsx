'use client'
import { Dialog as Base } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from '../primitives/button.tsx'
import { DragHandle } from '../primitives/dialog.tsx'

/** Kenardan gelen panel: telefon menüsü, süzgeçler ve kayıt ayrıntısı. */
export function Sheet({ open, onOpenChange, side, size = 'sm', title, actions, footer, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** `full`: telefonda tam ekran menü */
  side: 'left' | 'right' | 'full'
  /** `lg`: uzun ayrıntı sayfası (680 px); telefonda alttan açılır */
  size?: 'sm' | 'lg'
  title: ReactNode
  /** Başlıkta, kapat düğmesinin yanında: `RowActions` ya da "Tam sayfada aç" */
  actions?: ReactNode
  /** Altta sabit duran eylemler */
  footer?: ReactNode
  children: ReactNode
}) {
  const t = useLabels()
  const large = size === 'lg' && side !== 'full'
  return (
    <Base.Root open={open} onOpenChange={(o) => onOpenChange(o)}>
      <Base.Portal>
        <Base.Backdrop data-avlu="" className="fixed inset-0 z-50 bg-scrim transition-opacity duration-enter data-ending-style:duration-exit data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Base.Popup
          data-avlu=""
          className={cn(
            'fixed inset-y-0 z-50 flex flex-col bg-surface text-ink shadow-float outline-none transition-[translate,opacity] duration-enter ease-avlu data-ending-style:duration-exit',
            side !== 'full' && !large && 'w-[min(22rem,calc(100vw-3rem))]',
            side === 'left' && 'left-0 data-ending-style:-translate-x-full data-starting-style:-translate-x-full',
            side === 'right' && 'right-0 data-ending-style:translate-x-full data-starting-style:translate-x-full',
            side === 'full' && 'inset-x-0 data-ending-style:-translate-y-4 data-ending-style:opacity-0 data-starting-style:-translate-y-4 data-starting-style:opacity-0',
            large && 'w-[min(42.5rem,100vw)]',
            large && 'max-sm:top-auto max-sm:h-[92dvh] max-sm:w-full max-sm:rounded-t-dialog max-sm:data-ending-style:translate-x-0 max-sm:data-ending-style:translate-y-full max-sm:data-starting-style:translate-x-0 max-sm:data-starting-style:translate-y-full',
          )}
        >
          {large && <DragHandle />}
          <div className={cn('flex items-center gap-1 pt-[max(0.75rem,var(--avlu-safe-top))] pr-3 pb-3 pl-5', large && 'border-b border-line max-sm:pt-4 sm:pl-7')}>
            <Base.Title className="mr-auto min-w-0 truncate text-body font-semibold">{title}</Base.Title>
            {actions}
            <Base.Close render={<Button variant="plain" size="icon" />} data-avlu-close="" aria-label={t.close}><X aria-hidden /></Base.Close>
          </div>
          <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-3', footer ? 'pb-6' : 'pb-[max(1.5rem,var(--avlu-safe-bottom))]', large && 'px-5 pt-5 sm:px-7')}>{children}</div>
          {footer && <div className={cn('flex gap-2 border-t border-line px-5 pt-3 pb-[max(0.75rem,var(--avlu-safe-bottom))]', large && 'sm:px-7')}>{footer}</div>}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}
