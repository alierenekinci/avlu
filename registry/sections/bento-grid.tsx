import { cn } from 'avlu-kit'
import type { ReactNode } from 'react'

export interface BentoItem {
  title: ReactNode
  text: ReactNode
  visual?: ReactNode
  /** Altı sütunluk ızgarada kapladığı yer. Satır toplamı 6 olmalı. */
  span?: 2 | 3 | 4 | 6
  tone?: 'sunken' | 'ink' | 'accent'
}

const span = { 2: 'md:col-span-2', 3: 'md:col-span-3', 4: 'md:col-span-4', 6: 'md:col-span-6' }

/** Farklı boyda kutular. En önemli özellik en büyük kutuyu alır; hepsi aynı boydaysa liste kullan. */
export function BentoGrid({ items }: { items: BentoItem[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-6 md:gap-4">
      {items.map((b, i) => (
        <li
          key={i}
          data-theme={b.tone === 'ink' ? 'dark' : undefined}
          className={cn(
            'relative flex flex-col overflow-hidden rounded-[1.75rem]',
            span[b.span ?? 2],
            b.visual && b.span !== 6 && 'min-h-80',
            b.tone === 'ink' ? 'bg-surface' : b.tone === 'accent' ? 'bg-accent text-accent-ink' : 'bg-sunken',
          )}
        >
          <div className="relative z-10 p-7 md:p-8">
            <h3 className="text-title-3 font-semibold">{b.title}</h3>
            <p className={cn('mt-2 max-w-[28em] text-body', b.tone === 'accent' ? 'text-accent-ink' : 'text-ink-2')}>{b.text}</p>
          </div>
          {b.visual && <div className="relative mt-auto min-h-0">{b.visual}</div>}
        </li>
      ))}
    </ul>
  )
}
