'use client'
import { CircleAlert, CircleCheck, CircleDashed, CircleDotDashed, CirclePause, Clock, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Badge } from './badge.tsx'

/** Kayda takılan ad: konu, ekip, dosya türü. Durum için `StatusBadge`, süzgeç için `ChipGroup`. */
export function Tag({ children, icon, onRemove, removeLabel, className }: {
  children: ReactNode
  icon?: ReactNode
  onRemove?: () => void
  /** Çarpının adı: "Mobilya etiketini kaldır" */
  removeLabel?: string
  className?: string
}) {
  const t = useLabels()
  return (
    <span className={cn('inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-caption text-ink [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:text-ink-2', onRemove && 'pr-1 pointer-coarse:h-9', className)}>
      {icon}
      <span className="min-w-0 truncate">{children}</span>
      {onRemove && (
        <button type="button" aria-label={removeLabel ?? t.dismiss} onClick={onRemove} className="avlu-hit grid size-5 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-sunken hover:text-ink">
          <X className="size-3.5" aria-hidden />
        </button>
      )}
    </span>
  )
}

const statuses = {
  draft: ['neutral', CircleDashed, 'statusDraft'],
  waiting: ['neutral', Clock, 'statusWaiting'],
  running: ['accent', CircleDotDashed, 'statusRunning'],
  partial: ['warn', CirclePause, 'statusPartial'],
  done: ['ok', CircleCheck, 'statusDone'],
  error: ['danger', CircleAlert, 'statusError'],
} as const

export type Status = keyof typeof statuses

/** Bir işin durumu. Aynı durum her ekranda aynı ad, renk ve simgeyle görünür. Projene özgü durum için `Badge`. */
export function StatusBadge({ status, children, className }: {
  status: Status
  /** Adı değiştirir: "Ödendi". Yazmazsan "Tamamlandı" */
  children?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const [tone, Icon, label] = statuses[status]
  return <Badge tone={tone} className={className}><Icon aria-hidden />{children ?? t[label]}</Badge>
}

/** Çizgi; `label` verilirse ortasında yazı durur: "ya da". */
export function Divider({ label, className }: { label?: ReactNode; className?: string }) {
  if (!label) return <hr className={cn('border-line', className)} />
  return (
    <div role="separator" className={cn('flex items-center gap-4 text-caption text-ink-2 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line', className)}>
      {label}
    </div>
  )
}
