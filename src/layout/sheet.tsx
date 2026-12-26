'use client'
import { Dialog as Base } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from '../primitives/button.tsx'

/** Kenardan gelen panel: telefon menüsü ve dar ekrandaki yan panel. */
export function Sheet({ open, onOpenChange, side, title, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** `full`: telefonda tam ekran menü */
  side: 'left' | 'right' | 'full'
  title: ReactNode
  children: ReactNode
}) {
  const t = useLabels()
  return (
    <Base.Root open={open} onOpenChange={(o) => onOpenChange(o)}>
      <Base.Portal>
        <Base.Backdrop data-avlu="" className="fixed inset-0 z-50 bg-scrim transition-opacity duration-250 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Base.Popup
          data-avlu=""
          className={cn(
            'fixed inset-y-0 z-50 flex flex-col bg-surface text-ink shadow-float outline-none transition-[translate,opacity] duration-300 ease-avlu',
            side !== 'full' && 'w-[min(22rem,calc(100vw-3rem))]',
            side === 'left' && 'left-0 data-ending-style:-translate-x-full data-starting-style:-translate-x-full',
            side === 'right' && 'right-0 data-ending-style:translate-x-full data-starting-style:translate-x-full',
            side === 'full' && 'inset-x-0 data-ending-style:-translate-y-4 data-ending-style:opacity-0 data-starting-style:-translate-y-4 data-starting-style:opacity-0',
          )}
        >
          <div className="flex items-center justify-between gap-3 py-3 pr-3 pl-5">
            <Base.Title className="text-body font-semibold">{title}</Base.Title>
            <Base.Close render={<Button variant="plain" size="icon" />} aria-label={t.close}><X aria-hidden /></Base.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}
