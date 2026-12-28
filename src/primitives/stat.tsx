'use client'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { nodeText } from '../lib/text.ts'

export interface StatItem {
  label: ReactNode
  /** `undefined`: bekleniyor (iskelet). `null`: alınamadı (çizgi). 0 yalnız gerçekten sıfırsa. */
  value: ReactNode | undefined
  /** Değişim ya da bağlam: "geçen haftadan %12 fazla" */
  change?: ReactNode
  tone?: 'neutral' | 'ok' | 'danger'
  /** Verilirse kutu tıklanır: altındaki listeyi bu ölçüye göre süzer */
  onSelect?: () => void
  /** Süzgeç açıkken */
  pressed?: boolean
}

/** Yan yana ölçüler. Kendi genişliğine göre 2 ya da 4 sütun olur. */
export function StatRow({ items, className }: { items: StatItem[]; className?: string }) {
  const t = useLabels()
  return (
    <div className={cn('@container', className)}>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line @3xl:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ '--n': items.length } as React.CSSProperties}>
        {items.map((s, i) => (
          <div key={i} className={cn('relative bg-surface p-panel', s.onSelect && 'transition-colors hover:bg-sunken', s.pressed && 'bg-accent-soft hover:bg-accent-soft', items.length % 2 === 1 && i === items.length - 1 && 'col-span-2 @3xl:col-span-1')}>
            <dt className={cn('text-small text-ink-2', s.onSelect && '[&_button]:relative [&_button]:z-1')}>{s.label}</dt>
            <dd className="mt-1 text-title-3 font-semibold tabular-nums">
              {s.value === undefined ? (
                <><span className="sr-only">{t.loading}</span><span className="avlu-late my-1 block h-[1lh] w-20 max-w-full animate-pulse rounded-field bg-sunken motion-reduce:animate-none" aria-hidden /></>
              ) : s.value === null ? (
                <><span className="sr-only">{t.unavailable}</span><span className="text-ink-2" aria-hidden>—</span></>
              ) : s.value}
            </dd>
            {s.change && (
              <dd className={cn('mt-0.5 text-caption', s.tone === 'ok' ? 'text-ok' : s.tone === 'danger' ? 'text-danger' : 'text-ink-2')}>{s.change}</dd>
            )}
            {s.onSelect && <dd className="contents"><button type="button" aria-pressed={s.pressed ?? false} aria-label={nodeText(s.label)} onClick={s.onSelect} className="absolute inset-0 cursor-pointer focus-visible:-outline-offset-2" /></dd>}
          </div>
        ))}
      </dl>
    </div>
  )
}
