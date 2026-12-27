'use client'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Badge } from './badge.tsx'

/** Fiyat, varsa önceki fiyat ve indirim. Önceki fiyatı yalnız gerçekten uygulanmışsa göster. */
export function Price({ value, previous, discount, size = 'md', className }: {
  value: ReactNode
  previous?: ReactNode
  /** "%12 indirim" */
  discount?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const t = useLabels()
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5', className)}>
      <span className={cn('font-semibold tabular-nums', size === 'sm' && 'text-body', size === 'md' && 'text-lead', size === 'lg' && 'text-title-2')}>{value}</span>
      {previous && <s className="text-small text-ink-2 tabular-nums"><span className="sr-only">{t.previousPrice}: </span>{previous}</s>}
      {discount && <Badge tone="ok">{discount}</Badge>}
    </span>
  )
}
