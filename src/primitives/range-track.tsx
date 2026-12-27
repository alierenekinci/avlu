import { cn } from '../lib/cn.ts'

export interface TrackRange {
  from: number
  to: number
  label: string
}

/** Aralıkların bir eksende neyi kapsadığını gösterir. `from` ve `to` eşitse ince çizgi olur. Boşluklar görünür kalır. */
export function RangeTrack({ label, ranges, min, max, ticks = [], scale = 'linear', className }: {
  /** Çizimin sözle özeti (ekran okuyucu) */
  label: string
  ranges: TrackRange[]
  min: number
  max: number
  ticks?: number[]
  scale?: 'linear' | 'log'
  className?: string
}) {
  const f = scale === 'log' ? Math.log : (n: number) => n
  const at = (n: number) => Math.min(100, Math.max(0, ((f(n) - f(min)) / (f(max) - f(min))) * 100))
  return (
    <div role="img" aria-label={`${label}: ${ranges.map((r) => r.label).join(', ')}`} className={className}>
      <div className="relative h-12 overflow-hidden rounded-field border border-line bg-surface">
        {ranges.map((r, i) =>
          r.from === r.to ? (
            <span key={i} title={r.label} className="absolute inset-y-1.5 w-1 -translate-x-1/2 rounded-full bg-accent" style={{ left: `${at(r.from)}%` }} />
          ) : (
            <span key={i} title={r.label} className="absolute inset-y-2.5 rounded-md border border-accent bg-accent/35" style={{ left: `${at(r.from)}%`, width: `${at(r.to) - at(r.from)}%` }} />
          ),
        )}
      </div>
      {ticks.length > 0 && (
        <div className="relative mt-1 h-5 text-caption text-ink-2 tabular-nums">
          {ticks.map((n, i) => (
            <span key={n} className={cn('absolute', at(n) < 2 ? '' : at(n) > 98 ? '-translate-x-full' : '-translate-x-1/2', i % 2 === 1 && 'max-sm:hidden')} style={{ left: `${at(n)}%` }}>{n}</span>
          ))}
        </div>
      )}
    </div>
  )
}
