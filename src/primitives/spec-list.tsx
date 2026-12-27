import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export interface SpecItem {
  term: ReactNode
  value: ReactNode
  /** Terimin ne işe yaradığı; bilmeyen için tek cümle */
  note?: ReactNode
}

/** Teknik özellikler. Kendi genişliğine göre 1-3 sütun olur. */
export function SpecList({ items, className }: { items: SpecItem[]; className?: string }) {
  return (
    <div className={cn('@container', className)}>
      <dl className="grid gap-x-8 @sm:grid-cols-2 @3xl:grid-cols-3">
        {items.map((s, i) => (
          <div key={i} className="border-b border-line py-2.5">
            <dt className="text-caption text-ink-2">{s.term}</dt>
            <dd className="text-small font-medium">{s.value}</dd>
            {s.note && <dd className="mt-0.5 text-caption text-ink-2">{s.note}</dd>}
          </div>
        ))}
      </dl>
    </div>
  )
}
