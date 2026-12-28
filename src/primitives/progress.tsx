'use client'
import { Meter as BaseMeter } from '@base-ui/react/meter'
import { Progress as Base } from '@base-ui/react/progress'
import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useFormat, useLabels, useLocale } from '../lib/provider.tsx'

/** Kısa bekleme. 300 ms'den önce görünmez. İçeriğin yeri belliyse `Skeleton` kullan. */
export function Spinner({ label, className }: { label?: string; className?: string }) {
  const t = useLabels()
  return (
    <span role="status" className={cn('avlu-late inline-flex items-center gap-2 text-small text-ink-2', className)}>
      <LoaderCircle className="size-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
      <span className={label ? undefined : 'sr-only'}>{label ?? t.loading}</span>
    </span>
  )
}

/**
 * İlerleme. Ne kadar kaldığı ölçülmüyorsa `value={null}` ver: şerit akar, yüzde yazılmaz.
 * Sayılabilen işte `segments` parçaları ayrı gösterir ("Adım 2 / 5"); 40'tan çoksa düz çubuk olur.
 */
export function Progress({ label, hideLabel, value, max = 100, detail, segments, tone = 'accent', className }: {
  label: string
  hideLabel?: boolean
  value: number | null
  max?: number
  /** Sağdaki yazı; verilmezse yüzde. "3 / 12 dosya" */
  detail?: ReactNode
  segments?: number
  tone?: 'accent' | 'ok' | 'danger'
  className?: string
}) {
  const locale = useLocale()
  const format = useFormat()
  const fill = { accent: 'bg-accent', ok: 'bg-ok', danger: 'bg-danger' }[tone]
  const parts = segments && segments > 1 && segments <= 40 && value !== null ? segments : 0
  return (
    <Base.Root value={value} max={max} locale={locale} getAriaValueText={(_, v) => (v === null ? '' : typeof detail === 'string' ? detail : format.percent(v / max))} className={cn('min-w-0', className)}>
      <div className={cn('mb-1.5 flex items-baseline justify-between gap-4 text-small', hideLabel && 'sr-only')}>
        <Base.Label className="min-w-0 font-medium wrap-anywhere">{label}</Base.Label>
        <span className="shrink-0 text-ink-2 tabular-nums">{detail ?? (value === null ? null : format.percent(value / max))}</span>
      </div>
      {parts ? (
        <span className="flex h-1.5 gap-1" aria-hidden>
          {Array.from({ length: parts }, (_, i) => <span key={i} className={cn('flex-1 rounded-full transition-colors duration-move', i < Math.round((value! / max) * parts) ? fill : 'bg-line')} />)}
        </span>
      ) : (
        <Base.Track className="block h-1.5 overflow-hidden rounded-full bg-line">
          <Base.Indicator className={cn('block h-full rounded-full transition-[width] duration-enter', fill, value === null && 'avlu-flow')} />
        </Base.Track>
      )}
    </Base.Root>
  )
}

/** Kota ve doluluk. %80'de uyarı, dolunca hata rengine geçer; rengin yanında yazı da durur. */
export function Meter({ label, value, max, detail, note, className }: {
  label: string
  value: number
  max: number
  /** Sağdaki yazı: "42 / 50 müşteri" */
  detail: string
  /** Altta: "1 Ocak'ta yenilenir" */
  note?: ReactNode
  className?: string
}) {
  const rate = max > 0 ? value / max : 1
  const [track, fill] = rate >= 1 ? ['bg-danger-soft', 'bg-danger'] : rate >= 0.8 ? ['bg-warn-soft', 'bg-warn-fill'] : ['bg-accent-soft', 'bg-accent']
  return (
    <BaseMeter.Root value={Math.min(value, max)} max={max} aria-valuetext={detail} className={cn('min-w-0', className)}>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 text-small">
        <BaseMeter.Label className="min-w-0 font-medium wrap-anywhere">{label}</BaseMeter.Label>
        <span className="text-ink-2 tabular-nums">{detail}</span>
      </div>
      <BaseMeter.Track className={cn('block h-1.5 overflow-hidden rounded-full', track)}>
        <BaseMeter.Indicator className={cn('block h-full rounded-full transition-[width] duration-enter', fill)} />
      </BaseMeter.Track>
      {note && <p className="mt-1.5 text-caption text-ink-2">{note}</p>}
    </BaseMeter.Root>
  )
}

const ring = { sm: [28, 3], md: [40, 4], lg: [64, 5] } as const

/** Küçük halka: listede ya da kartta "5 adımdan 2'si bitti". Ortasına en çok iki üç karakter sığar. */
export function ProgressRing({ label, value, max = 100, size = 'md', children, className }: {
  label: string
  value: number
  max?: number
  size?: keyof typeof ring
  children?: ReactNode
  className?: string
}) {
  const [box, width] = ring[size]
  const r = (box - width) / 2
  const length = 2 * Math.PI * r
  const rate = Math.min(1, Math.max(0, value / max))
  return (
    <span role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={cn('relative inline-grid shrink-0 place-items-center text-caption font-semibold tabular-nums', className)} style={{ width: box, height: box }}>
      <svg viewBox={`0 0 ${box} ${box}`} className="absolute inset-0 -rotate-90" fill="none" strokeWidth={width} aria-hidden>
        <circle cx={box / 2} cy={box / 2} r={r} className="stroke-line" />
        {rate > 0 && <circle cx={box / 2} cy={box / 2} r={r} strokeLinecap="round" strokeDasharray={`${rate * length} ${length}`} className="stroke-accent transition-[stroke-dasharray] duration-enter" />}
      </svg>
      <span className="relative" aria-hidden>{children}</span>
    </span>
  )
}
