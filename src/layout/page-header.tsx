import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/** Uygulama ekranının başlığı. Ad, menüdeki adla aynı olmalı. */
export function PageHeader({ title, description, breadcrumbs, actions, className }: {
  title: ReactNode
  description?: ReactNode
  /** Alt sayfalarda `<Breadcrumbs />` */
  breadcrumbs?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
      <div className="min-w-0">
        {breadcrumbs && <div className="mb-1">{breadcrumbs}</div>}
        <h1 className="text-title-3 font-semibold">{title}</h1>
        {description && <p className="mt-0.5 text-small text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
