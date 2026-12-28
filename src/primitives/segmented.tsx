'use client'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { nodeText } from '../lib/text.ts'

export interface SegmentItem<V extends string = string> {
  value: V
  label: string
  /** Verilirse yalnız simge görünür; `label` ekran okuyucuya söylenir */
  icon?: ReactNode
  count?: ReactNode
}

/** Birbirini dışlayan 2-4 kısa seçenek. İçerik değiştiriyorsa `Tabs`, bir ayar ya da süzgeçse bunu kullan. */
export function Segmented<V extends string>({ label, items, value, onValueChange, className }: {
  label: string
  items: SegmentItem<V>[]
  value: V
  onValueChange: (value: NoInfer<V>) => void
  className?: string
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(v) => onValueChange(v as V)}
      className={cn('avlu-fade-x flex w-fit max-w-full [scrollbar-width:none] overflow-x-auto rounded-button bg-sunken p-1', className)}
    >
      {items.map((i) => (
        <Radio.Root
          key={i.value}
          value={i.value}
          // Field ya da SettingRow içinde her seçenek satırın adıyla ("Tema") okunurdu; kendi adı açık yazılır.
          aria-label={i.count != null ? `${i.label} ${nodeText(i.count)}` : i.label}
          title={i.icon ? i.label : undefined}
          className={cn(
            'flex h-control-sm shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-button-inner text-small font-medium whitespace-nowrap text-ink-2 transition-colors hover:text-ink [&_svg]:size-4',
            'focus-visible:-outline-offset-2 data-checked:bg-surface data-checked:text-ink data-checked:shadow-sm data-checked:outline-1 data-checked:outline-line focus-visible:data-checked:outline-2 focus-visible:data-checked:outline-accent',
            i.icon ? 'w-control-sm' : 'px-3.5',
          )}
        >
          {i.icon ?? i.label}
          {i.count != null && <span className="text-caption font-normal text-ink-2 tabular-nums">{i.count}</span>}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
