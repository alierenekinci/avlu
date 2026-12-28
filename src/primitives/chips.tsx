'use client'
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

export interface ChipItem<V extends string = string> {
  value: V
  label: ReactNode
  /** Bu seçenekle kaç sonuç kalır. 0 ise ve seçili değilse gizlenir. */
  count?: number
}

const chip = cn(
  'inline-flex h-control-sm shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-small whitespace-nowrap text-ink transition-colors hover:border-ink-2',
  'aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground disabled:cursor-not-allowed disabled:opacity-45',
)

/**
 * Süzgeç seçenekleri. `value` her zaman dizidir; `multiple={false}` iken en çok bir öğe taşır ve seçili olana
 * tekrar basınca boşalır. `scroll` dar ekranda tek satırda kaydırır.
 */
export function ChipGroup<V extends string>({ legend, hideLegend, items, value, onValueChange, multiple = true, scroll, className }: {
  legend: string
  hideLegend?: boolean
  items: ChipItem<V>[]
  value: readonly V[]
  onValueChange: (value: NoInfer<V>[]) => void
  multiple?: boolean
  scroll?: boolean
  className?: string
}) {
  const visible = items.filter((i) => i.count !== 0 || value.includes(i.value))
  if (visible.length === 0) return null
  const toggle = (v: V) => {
    if (value.includes(v)) onValueChange(value.filter((x) => x !== v))
    else onValueChange(multiple ? [...value, v] : [v])
  }
  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className={cn(hideLegend ? 'sr-only' : 'mb-2 text-small font-semibold text-ink')}>{legend}</legend>
      <div className={cn('flex gap-1.5', scroll ? 'avlu-fade-x -m-0.5 [scrollbar-width:none] overflow-x-auto p-0.5 md:flex-wrap' : 'flex-wrap')}>
        {visible.map((i) => {
          const on = value.includes(i.value)
          return (
            <button key={i.value} type="button" aria-pressed={on} onClick={() => toggle(i.value)} className={chip}>
              {i.label}
              {i.count != null && <span className={cn('text-caption tabular-nums', on ? 'text-ground' : 'text-ink-2')}>{i.count}</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export interface ActiveFilter {
  id: string
  label: string
  onRemove: () => void
}

/** Seçilmiş süzgeçler. Her biri tek dokunuşla kalkar; birden çoksa hepsini kaldıran düğme çıkar. */
export function ActiveFilters({ items, onClear, className }: { items: ActiveFilter[]; onClear: () => void; className?: string }) {
  const t = useLabels()
  if (items.length === 0) return null
  return (
    <div role="group" aria-label={t.activeFilters} className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          aria-label={t.removeFilter(i.label)}
          onClick={i.onRemove}
          className="inline-flex h-control-sm cursor-pointer items-center gap-1.5 rounded-full bg-accent-soft pr-2.5 pl-3.5 text-small text-accent transition-colors hover:bg-line"
        >
          {i.label}
          <X className="size-3.5" aria-hidden />
        </button>
      ))}
      {items.length > 1 && (
        <button type="button" onClick={onClear} className="h-control-sm cursor-pointer rounded-full px-3 text-small text-ink-2 underline underline-offset-4 hover:text-ink">{t.clearAll}</button>
      )}
    </div>
  )
}
