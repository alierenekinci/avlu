'use client'
import { Check, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

export interface StepItem {
  label: ReactNode
  description?: ReactNode
  /** Bu adımda düzeltilmesi gereken bir şey var */
  error?: boolean
}

/** Sırası olan işin neresinde olunduğu: kurulum, ödeme, içe aktarma. Yer varsa yan yana, yoksa alt alta. */
export function Steps({ label, items, current, className }: {
  label: string
  items: StepItem[]
  /** Şu anki adım, 0'dan başlar. Bütün adımlar bittiyse `items.length` */
  current: number
  className?: string
}) {
  const t = useLabels()
  return (
    <div className={cn('@container min-w-0', className)}>
      <ol aria-label={label} className="flex flex-col @xl:flex-row">
        {items.map((s, i) => {
          const done = i < current && !s.error
          const active = i === current
          const last = i === items.length - 1
          return (
            <li key={i} aria-current={active ? 'step' : undefined} className={cn('relative flex min-w-0 gap-3 not-last:pb-5 @xl:flex-col @xl:gap-2.5 @xl:not-last:pr-4 @xl:not-last:pb-0', !last && '@xl:flex-1')}>
              {!last && <span className={cn('absolute top-9 bottom-1 left-3.5 w-px @xl:top-3.5 @xl:right-2 @xl:bottom-auto @xl:left-9 @xl:h-px @xl:w-auto', done ? 'bg-accent' : 'bg-line-strong')} aria-hidden />}
              <span
                aria-hidden
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full text-caption font-semibold tabular-nums [&_svg]:size-4',
                  s.error ? 'bg-danger-soft text-danger' : done ? 'bg-accent-soft text-accent' : active ? 'bg-accent text-accent-ink' : 'border border-line-strong text-ink-2',
                )}
              >
                {s.error ? <TriangleAlert /> : done ? <Check /> : i + 1}
              </span>
              <div className="min-w-0 pt-0.5 @xl:pt-0">
                <p className={cn('text-small', active ? 'font-semibold' : 'text-ink-2')}>
                  {s.label}
                  {(s.error || done || active) && <span className="sr-only"> ({s.error ? t.stepError : done ? t.stepDone : t.stepCurrent})</span>}
                </p>
                {s.description && <p className={cn('text-caption', s.error ? 'text-danger' : 'text-ink-2')}>{s.description}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
