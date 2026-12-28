'use client'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'

/** Yükleniyor iskeleti; 300 ms'den kısa beklemede görünmez, yerini tutar. Gelecek içeriğin satır sayısını ve yüksekliğini ver ki sayfa zıplamasın. */
export function Skeleton({ rows = 3, rowClassName = 'h-14', className }: { rows?: number; rowClassName?: string; className?: string }) {
  const t = useLabels()
  return (
    <div role="status" aria-label={t.loading} className={cn('avlu-late space-y-3', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={cn('animate-pulse rounded-field bg-sunken motion-reduce:animate-none', rowClassName)} />
      ))}
    </div>
  )
}

/** Boş ekran: ne olacağını ve ilk adımı söyler. */
export function EmptyState({ title, children, action, icon, className }: {
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-14 text-center', className)}>
      {icon && <span className="mb-4 text-ink-2 [&_svg]:size-7" aria-hidden>{icon}</span>}
      <p className="text-lead font-semibold">{title}</p>
      {children && <div className="mt-1.5 max-w-sm text-body text-ink-2">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Hata: ne olduğunu ve ne yapılacağını söyler. */
export function ErrorState({ title, children, onRetry, className }: {
  title?: ReactNode
  children?: ReactNode
  onRetry?: () => void
  className?: string
}) {
  const t = useLabels()
  return (
    <div role="alert" className={cn('flex flex-wrap items-center justify-between gap-4 rounded-panel bg-danger-soft p-panel', className)}>
      <div className="min-w-0">
        <p className="text-body font-semibold text-danger">{title ?? t.errorTitle}</p>
        {children && <div className="text-small text-ink">{children}</div>}
      </div>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{t.retry}</Button>}
    </div>
  )
}
