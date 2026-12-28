'use client'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useFormat, useLabels } from '../lib/provider.tsx'

/** Eksen yuvarlak sayılarla artar: 1, 2, 2,5 ya da 5'in 10 katları. 0'dan başlar, en büyük değeri kapsar. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1]
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= raw * 0.999)!
  const digits = Math.max(0, 1 - Math.floor(Math.log10(step)))
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => Number((i * step).toFixed(digits)))
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/** Fare, parmak ve oklarla gezilen tek odak durağı. Ekran okuyucu her adımda değeri okur. */
function useScrub(count: number, at: (rate: number) => number) {
  const [active, setActive] = useState<number | null>(null)
  const clamp = (n: number) => Math.min(count - 1, Math.max(0, n))
  return {
    active,
    setActive,
    pointer: {
      onPointerMove: (e: PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); setActive(clamp(at((e.clientX - r.left) / r.width))) },
      onPointerLeave: () => setActive(null),
    },
    keyboard: {
      tabIndex: 0,
      onFocus: () => setActive((a) => a ?? count - 1),
      onBlur: () => setActive(null),
      onKeyDown: (e: KeyboardEvent) => {
        const next = { ArrowLeft: (active ?? count) - 1, ArrowDown: (active ?? count) - 1, ArrowRight: (active ?? -1) + 1, ArrowUp: (active ?? -1) + 1, Home: 0, End: count - 1 }[e.key]
        if (next === undefined) return
        e.preventDefault()
        setActive(clamp(next))
      },
    },
  }
}

function Tip({ x, title, children }: { x: number; title: ReactNode; children: ReactNode }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute bottom-full z-10 mb-1 rounded-lg bg-ink px-2.5 py-1.5 text-caption whitespace-nowrap text-ground', x > 0.66 ? '-translate-x-full' : x > 0.33 && '-translate-x-1/2')} style={{ left: `${x * 100}%` }}>
      <span className="block opacity-80">{title}</span>
      {children}
    </div>
  )
}

/** Eksen yazıları, ızgara çizgileri ve alttaki adlar iki grafikte de aynıdır. */
function Frame({ ticks, format, labels, width, height, children, edge }: { ticks: number[]; format: (n: number) => string; labels: string[]; width: number; height: number; children: ReactNode; edge?: boolean }) {
  const every = Math.max(1, Math.ceil((labels.length * 60) / Math.max(width, 60)))
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col-reverse justify-between text-right text-caption leading-none text-ink-2 tabular-nums" style={{ height }} aria-hidden>
        {ticks.map((v) => <span key={v} className="-my-1.5">{format(v)}</span>)}
      </div>
      <div className="relative" style={{ height }}>
        <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>{ticks.map((v, i) => <span key={v} className={cn('h-px', i === ticks.length - 1 ? 'bg-line-strong' : 'bg-line')} />)}</div>
        {children}
      </div>
      <span />
      <div className={cn('relative mt-2 flex h-[1.4em] text-caption text-ink-2', edge && 'justify-between')} aria-hidden>
        {labels.map((l, i) => (
          <span key={i} className={cn('relative', edge ? 'w-0' : 'flex-1')}>
            {i % every === 0 && <span className={cn('absolute whitespace-nowrap', !edge || (i > 0 && i < labels.length - 1) ? 'left-1/2 -translate-x-1/2' : i > 0 ? 'right-0' : 'left-0')}>{l}</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Grafikteki her değer tabloda da vardır: ipucu göremeyen de okur, kopyalayan da. */
function DataView({ label, head, rows }: { label: string; head: string[]; rows: ReactNode[][] }) {
  const t = useLabels()
  return (
    <details className="group mt-3">
      <summary className="inline-flex cursor-pointer items-center rounded-sm text-caption text-ink-2 underline underline-offset-4 hover:text-ink pointer-coarse:min-h-11">{t.showTable}</summary>
      <div className="mt-2 max-h-72 overflow-auto" tabIndex={0} role="region" aria-label={label}>
        <table className="w-full border-collapse text-caption tabular-nums">
          <thead><tr>{head.map((h, i) => <th key={i} scope="col" className={cn('border-b border-line py-1.5 pr-4 font-medium text-ink-2', i ? 'text-right' : 'text-left')}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j} className="border-b border-line py-1.5 pr-4 text-right">{c}</td> : <th key={j} scope="row" className="border-b border-line py-1.5 pr-4 text-left font-normal">{c}</th>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  )
}

export interface BarDatum {
  /** Eksendeki kısa ad: "Mar" */
  label: string
  /** Ölçülmemişse `null`: çubuk çizilmez, "—" yazar. 0 yalnız gerçekten sıfırsa */
  value: number | null
  /** İpucunda ve tabloda geçen uzun ad: "Mart 2026" */
  name?: string
}

/**
 * Tek serili çubuk grafik. `onSelect` verilirse çubuklar düğme olur ve listeyi süzer; seçilmeyenler solar.
 * Başlığını ve biriminiyi `Panel` ile ver; grafik kendi başlığını çizmez.
 */
export function BarChart({ label, data, format, axisFormat, height = 176, selected, onSelect, table = true, className }: {
  /** Ekran okuyucu ve tablo adı: "Aylık ciro" */
  label: string
  data: BarDatum[]
  format?: (value: number) => string
  /** Eksende daha kısa yazım. Verilmezse `format` */
  axisFormat?: (value: number) => string
  height?: number
  selected?: number | null
  onSelect?: (index: number) => void
  table?: boolean
  className?: string
}) {
  const number = useFormat().number
  const show = format ?? number
  const [box, width] = useWidth()
  const { active, setActive, pointer, keyboard } = useScrub(data.length, (r) => Math.floor(r * data.length))
  const ticks = niceTicks(Math.max(0, ...data.map((d) => d.value ?? 0)))
  const top = ticks.at(-1)!
  const text = (d: BarDatum) => (d.value === null ? '—' : show(d.value))
  const now = active === null ? undefined : data[active]
  const bar = (d: BarDatum, i: number) => (
    <span
      className={cn('mx-auto block w-[calc(100%-2px)] max-w-6 rounded-t-sm bg-accent transition-opacity', active !== null && active !== i && 'opacity-60', selected != null && selected !== i && 'opacity-35')}
      style={{ height: `${((d.value ?? 0) / top) * 100}%`, minHeight: d.value ? 2 : 0 }}
    />
  )
  const slot = 'flex h-full min-w-0 flex-1 flex-col justify-end'
  return (
    <figure className={cn('min-w-0', className)}>
      <Frame ticks={ticks} format={axisFormat ?? show} labels={data.map((d) => d.label)} width={width} height={height}>
        <div ref={box} className="absolute inset-0 touch-pan-y" {...pointer}>
          {onSelect ? (
            <div role="group" aria-label={label} className="flex h-full">
              {data.map((d, i) => (
                <button key={i} type="button" aria-pressed={selected === i} aria-label={`${d.name ?? d.label}: ${text(d)}`} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => onSelect(i)} className={cn(slot, 'cursor-pointer rounded-sm focus-visible:-outline-offset-1')}>
                  {bar(d, i)}
                </button>
              ))}
            </div>
          ) : (
            // avlu-izin: grafik tek odak durağıdır; oklarla gezilir ve her adımda değeri söyler
            <div role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={data.length - 1} aria-valuenow={active ?? data.length - 1} aria-valuetext={((d) => (d ? `${d.name ?? d.label}: ${text(d)}` : ''))(now ?? data.at(-1))} className="flex h-full rounded-sm" {...keyboard}>
              {data.map((d, i) => <span key={i} className={slot}>{bar(d, i)}</span>)}
            </div>
          )}
          {now && <Tip x={(active! + 0.5) / data.length} title={now.name ?? now.label}><span className="font-semibold tabular-nums">{text(now)}</span></Tip>}
        </div>
      </Frame>
      {table && <DataView label={label} head={['', label]} rows={data.map((d) => [d.name ?? d.label, text(d)])} />}
    </figure>
  )
}

const stroke = ['stroke-chart-1', 'stroke-chart-2', 'stroke-chart-3', 'stroke-chart-4', 'stroke-chart-5']
const fill = ['fill-chart-1', 'fill-chart-2', 'fill-chart-3', 'fill-chart-4', 'fill-chart-5']
const back = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

export interface LineSeries {
  name: string
  /** `labels` ile aynı uzunlukta; ölçülmeyen nokta `null` ise çizgi orada kopar */
  values: (number | null)[]
}

/** Zaman içinde değişim. En çok 5 seri; sıraları ve renkleri süzünce değişmesin. Farklı birimleri aynı grafiğe koyma. */
export function LineChart({ label, labels, series, format, axisFormat, height = 200, table = true, className }: {
  label: string
  labels: string[]
  series: LineSeries[]
  format?: (value: number) => string
  axisFormat?: (value: number) => string
  height?: number
  table?: boolean
  className?: string
}) {
  const number = useFormat().number
  const show = format ?? number
  const [box, width] = useWidth()
  const count = labels.length
  const { active, pointer, keyboard } = useScrub(count, (r) => Math.round(r * (count - 1)))
  const ticks = niceTicks(Math.max(0, ...series.flatMap((s) => s.values.map((v) => v ?? 0))))
  const top = ticks.at(-1)!
  const x = (i: number) => (count > 1 ? (i / (count - 1)) * width : width / 2)
  const y = (v: number) => height - (v / top) * height
  const path = (values: (number | null)[]) => values.map((v, i) => (v === null ? '' : `${i === 0 || values[i - 1] === null ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)).join('')
  const text = (v: number | null | undefined) => (v == null ? '—' : show(v))
  const at = active ?? count - 1
  const single = series.length === 1
  const visible = series.slice(0, 5)
  return (
    <figure className={cn('min-w-0', className)}>
      {!single && (
        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-caption text-ink-2">
          {visible.map((s, i) => <li key={s.name} className="flex items-center gap-2"><span className={cn('h-0.5 w-4 rounded-full', back[i])} aria-hidden />{s.name}</li>)}
        </ul>
      )}
      <Frame ticks={ticks} format={axisFormat ?? show} labels={labels} width={width} height={height} edge>
        {/* avlu-izin: grafik tek odak durağıdır; oklarla gezilir ve her adımda bütün serileri söyler */}
        <div ref={box} role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={count - 1} aria-valuenow={at} aria-valuetext={`${labels[at] ?? ''}: ${visible.map((s) => `${single ? '' : `${s.name} `}${text(s.values[at])}`).join(', ')}`} className="absolute inset-0 touch-pan-y rounded-sm" {...pointer} {...keyboard}>
          {width > 0 && (
            <svg width={width} height={height} className="absolute inset-0 overflow-visible" fill="none" aria-hidden>
              {active !== null && <line x1={x(active)} x2={x(active)} y1={0} y2={height} className="stroke-line-strong" />}
              {visible.map((s, i) => <path key={s.name} d={path(s.values)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className={single ? 'stroke-accent' : stroke[i]} />)}
              {visible.map((s, i) => { const v = s.values[at]; return v == null ? null : <circle key={s.name} cx={x(at)} cy={y(v)} r={4} strokeWidth={2} className={cn('stroke-surface', single ? 'fill-accent' : fill[i])} /> })}
            </svg>
          )}
          {active !== null && (
            <Tip x={count > 1 ? active / (count - 1) : 0.5} title={labels[active]}>
              {visible.map((s, i) => (
                <span key={s.name} className="flex items-center gap-2">
                  {!single && <span className={cn('h-0.5 w-3 rounded-full', back[i])} />}
                  <span className="font-semibold tabular-nums">{text(s.values[active])}</span>
                  {!single && <span className="opacity-80">{s.name}</span>}
                </span>
              ))}
            </Tip>
          )}
        </div>
      </Frame>
      {table && <DataView label={label} head={['', ...visible.map((s) => s.name)]} rows={labels.map((l, i) => [l, ...visible.map((s) => text(s.values[i]))])} />}
    </figure>
  )
}

/** Bütünün parçaları. En çok 5 dilim; fazlası "Diğer" olur. Değerler listede yazar, halka yalnız oranı gösterir. */
export function DonutChart({ label, data, format, center, className }: {
  label: string
  /** Büyükten küçüğe sıralı ver */
  data: { label: string; value: number }[]
  format?: (value: number) => string
  /** Halkanın ortası; verilmezse toplam */
  center?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const f = useFormat()
  const show = format ?? f.number
  const [active, setActive] = useState<number | null>(null)
  const total = data.reduce((n, d) => n + d.value, 0)
  const rest = data.slice(4)
  const parts = data.length > 5 ? [...data.slice(0, 4), { label: t.other, value: rest.reduce((n, d) => n + d.value, 0) }] : data
  const r = 41
  const length = 2 * Math.PI * r
  const gap = parts.filter((p) => p.value > 0).length > 1 ? 1.4 : 0
  let start = 0
  return (
    <figure className={cn('@container min-w-0', className)}>
      <div className="flex flex-col items-center gap-x-8 gap-y-5 @sm:flex-row">
        <div className="relative size-36 shrink-0">
          <svg viewBox="0 0 100 100" className="-rotate-90" fill="none" role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${show(p.value)}`).join(', ')}`}>
            {total === 0 && <circle cx={50} cy={50} r={r} strokeWidth={14} className="stroke-line" />}
            {parts.map((p, i) => {
              const part = total > 0 ? (p.value / total) * length : 0
              const offset = -start
              start += part
              return part > 0 && <circle key={p.label} cx={50} cy={50} r={r} strokeWidth={14} strokeDasharray={`${Math.max(0.6, part - gap)} ${length}`} strokeDashoffset={offset} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)} className={cn('transition-opacity', stroke[i], active !== null && active !== i && 'opacity-30')} />
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            {center ?? <><span className="text-body font-semibold tabular-nums">{show(active === null ? total : parts[active]!.value)}</span><span className="max-w-22 truncate text-caption text-ink-2">{active === null ? t.total : parts[active]!.label}</span></>}
          </div>
        </div>
        <ul className="w-full min-w-0 flex-1 divide-y divide-line text-small">
          {parts.map((p, i) => (
            <li key={p.label} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)} className="flex items-center gap-3 py-1.5">
              <span className={cn('size-2.5 shrink-0 rounded-full', back[i])} aria-hidden />
              <span className="min-w-0 flex-1 truncate">{p.label}</span>
              <span className="tabular-nums">{show(p.value)}</span>
              <span className="w-10 text-right text-caption text-ink-2 tabular-nums">{total > 0 ? f.percent(p.value / total) : '—'}</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}
