'use client'
import { Slider as Base } from '@base-ui/react/slider'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

/** İki uçlu aralık: fiyat, yıl, süre süzgeci. Tek değer için `Slider`. */
export function RangeSlider({ label, value, onValueChange, onCommit, min = 0, max = 100, step = 1, format = String, className }: {
  label: string
  value: readonly [number, number]
  onValueChange: (value: [number, number]) => void
  /** Bırakınca bir kez çağrılır; sunucudan sonuç istiyorsan bunu kullan */
  onCommit?: (value: [number, number]) => void
  min?: number
  max?: number
  step?: number
  /** Görünen ve ekran okuyucuya söylenen değer: `(n) => '35.000 TL'` */
  format?: (value: number) => string
  className?: string
}) {
  const t = useLabels()
  return (
    <Base.Root
      value={value}
      onValueChange={(v) => onValueChange(v as [number, number])}
      onValueCommitted={(v) => onCommit?.(v as [number, number])}
      min={min}
      max={max}
      step={step}
      thumbAlignment="edge"
      className={cn('min-w-0', className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="min-w-0 text-small font-semibold wrap-anywhere">{label}</span>
        <span className="text-small tabular-nums" aria-hidden>{format(value[0])} – {format(value[1])}</span>
      </div>
      <Base.Control className="flex h-11 w-full cursor-pointer touch-none items-center select-none">
        <Base.Track className="h-1.5 w-full rounded-full bg-line-strong">
          <Base.Indicator className="rounded-full bg-accent" />
          {[t.minimum, t.maximum].map((name, i) => (
            <Base.Thumb
              key={i}
              index={i}
              aria-label={`${label}, ${name}`}
              getAriaValueText={(_, v) => format(v)}
              className="size-5 rounded-full border-2 border-accent bg-surface before:absolute before:-inset-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            />
          ))}
        </Base.Track>
      </Base.Control>
    </Base.Root>
  )
}
