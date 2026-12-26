'use client'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLabels } from '../lib/provider.tsx'
import { useMedia } from '../lib/use-media.ts'
import { Button } from '../primitives/button.tsx'
import { Tooltip } from '../primitives/popover.tsx'
import { Sheet } from './sheet.tsx'

/**
 * Seçilen kaydın ayrıntısı. Geniş ekranda (1280 px+) içeriğin yanında durur ve sayfa kullanılmaya devam eder;
 * daha dar ekranda sağdan açılan panel olur. AppShell'in `panel` alanına verilir.
 */
export function SidePanel({ open, onOpenChange, title, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children: ReactNode
}) {
  const t = useLabels()
  const wide = useMedia('(min-width: 80rem)')
  if (!wide) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} side="right" title={title}>
        <div className="px-2">{children}</div>
      </Sheet>
    )
  }
  if (!open) return null
  return (
    <aside className="sticky top-0 flex h-dvh w-88 shrink-0 flex-col border-l border-line bg-surface">
      <div className="flex min-h-14 items-center justify-between gap-3 py-2 pr-2 pl-5">
        <h2 className="min-w-0 truncate text-body font-semibold">{title}</h2>
        <Tooltip content={t.closePanel} side="left">
          <Button variant="plain" size="icon-sm" aria-label={t.closePanel} onClick={() => onOpenChange(false)}><X aria-hidden /></Button>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
    </aside>
  )
}
