import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export interface StatItem {
  label: ReactNode
  value: ReactNode
  /** Değişim ya da bağlam: "geçen haftadan %12 fazla" */
  change?: ReactNode
  tone?: 'neutral' | 'ok' | 'danger'
}

/** Yan yana ölçüler. Kendi genişliğine göre 2 ya da 4 sütun olur. */
export function StatRow({ items, className }: { items: StatItem[]; className?: string }) {
  return (
    <div className={cn('@container', className)}>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line @3xl:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ '--n': items.length } as React.CSSProperties}>
        {items.map((s, i) => (
          <div key={i} className={cn('bg-surface p-panel', items.length % 2 === 1 && i === items.length - 1 && 'col-span-2 @3xl:col-span-1')}>
            <dt className="text-small text-ink-2">{s.label}</dt>
            <dd className="mt-1 text-title-3 font-semibold tabular-nums">{s.value}</dd>
            {s.change && (
              <dd className={cn('mt-0.5 text-caption', s.tone === 'ok' ? 'text-ok' : s.tone === 'danger' ? 'text-danger' : 'text-ink-2')}>{s.change}</dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  )
}
