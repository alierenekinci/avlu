'use client'
import { useId, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/** Yaklaşık değer seçimi (bütçe, parlaklık). Kesin sayı gerekiyorsa `Input type="number"` kullan. */
export function Slider({ label, hideLabel, value, onValueChange, min = 0, max = 100, step = 1, format = String, className }: {
  label: ReactNode
  hideLabel?: boolean
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Görünen ve ekran okuyucuya söylenen değer: `(n) => '35.000 TL'` */
  format?: (value: number) => string
  className?: string
}) {
  const id = useId()
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className={cn('text-small font-semibold', hideLabel && 'sr-only')}>{label}</label>
        <output htmlFor={id} className="ml-auto text-title-3 font-semibold tabular-nums">{format(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(e) => onValueChange(+e.target.value)}
        className="h-11 w-full cursor-pointer accent-accent"
      />
    </div>
  )
}
