'use client'
import { cn } from 'avlu-kit'
import { useState } from 'react'

/** Haftalık çubuk grafik. Fareyle ve klavyeyle değer okunur; son hafta vurguludur. */
export function RevenueChart({ data, className }: { data: number[]; className?: string }) {
  const [active, setActive] = useState(data.length - 1)
  const max = Math.max(...data)
  const week = (i: number) => (i === data.length - 1 ? 'Bu hafta' : `${data.length - 1 - i} hafta önce`)
  return (
    <figure className={className}>
      <figcaption className="flex items-baseline gap-2" aria-live="polite">
        <span className="text-title-3 font-semibold tabular-nums">{data[active]} bin TL</span>
        <span className="text-small text-ink-2">{week(active)}</span>
      </figcaption>
      <div className="mt-4 flex h-40 border-b border-line-strong">
        {data.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${week(i)}: ${v} bin TL`}
            aria-pressed={i === active}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className="group flex h-full min-w-0 flex-1 cursor-pointer flex-col justify-end px-[2px] sm:px-1.5"
          >
            <span className={cn('block w-full rounded-t-[4px] transition-colors', i === active ? 'bg-accent' : 'bg-accent/30 group-hover:bg-accent/55')} style={{ height: `${(v / max) * 100}%` }} />
          </button>
        ))}
      </div>
    </figure>
  )
}
