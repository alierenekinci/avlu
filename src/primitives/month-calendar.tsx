'use client'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels, useLocale } from '../lib/provider.tsx'
import { Button } from './button.tsx'

export interface CalendarEntry {
  /** "2026-12-29" */
  date: string
  label: string
  tone?: 'accent' | 'ok' | 'warn' | 'danger' | 'neutral'
}

/** Yerel gün: `toISOString` akşam saatlerinde bir gün kaydırır. */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const add = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)
/** Ay değişince gün taşmasın: 31 Ocak + 1 ay = 28 Şubat */
const addMonth = (d: Date, n: number) => { const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)) }

/** Haftanın ilk günü dile göre: tr pazartesi (1), en-US pazar (0). */
function firstDay(locale: string) {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }
    return ((l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1) % 7
  } catch { return 1 }
}

const tones = { accent: 'bg-accent-soft text-accent', ok: 'bg-ok-soft text-ok', warn: 'bg-warn-soft text-warn', danger: 'bg-danger-soft text-danger', neutral: 'bg-sunken text-ink-2' }
const dots = { accent: 'bg-accent', ok: 'bg-ok', warn: 'bg-warn-fill', danger: 'bg-danger', neutral: 'bg-ink-2' }

/**
 * Ay görünümü: teslimler, randevular, yayın planı. Dar yerde kayıtlar noktaya döner; seçilen günün listesini altına sen koyarsın.
 * Oklar günü, PageUp ve PageDown ayı değiştirir; parmakla yana çekilir. Tek tarih seçmek için `Input type="date"` kullan.
 */
export function MonthCalendar({ label, month, onMonthChange, selected, onSelect, entries = [], holiday, now = new Date(), className }: {
  label: string
  /** Gösterilen aydan herhangi bir gün */
  month: Date
  onMonthChange: (month: Date) => void
  /** "2026-12-29" */
  selected?: string | null
  onSelect: (day: string) => void
  entries?: CalendarEntry[]
  /** Tatilse adını döndür: gün taranır ve adı söylenir */
  holiday?: (day: string) => string | undefined
  now?: Date
  className?: string
}) {
  const t = useLabels()
  const locale = useLocale()
  const grid = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = add(first, -((first.getDay() - firstDay(locale) + 7) % 7))
  const weeks = Math.ceil((Math.round((addMonth(first, 1).getTime() - start.getTime()) / 864e5)) / 7)
  const days = Array.from({ length: weeks * 7 }, (_, i) => add(start, i))
  const inMonth = (d: Date) => d.getMonth() === first.getMonth()
  const today = dayKey(now)
  const stop = [focused, selected, today].find((k) => days.some((d) => inMonth(d) && dayKey(d) === k)) ?? dayKey(first)
  const go = (d: Date) => {
    const key = dayKey(d)
    setFocused(key)
    if (d.getMonth() !== first.getMonth() || d.getFullYear() !== first.getFullYear()) onMonthChange(d)
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${key}"]`)?.focus())
  }
  const onKeyDown = (e: KeyboardEvent, d: Date) => {
    const weekday = (d.getDay() - firstDay(locale) + 7) % 7
    const next = { ArrowLeft: add(d, -1), ArrowRight: add(d, 1), ArrowUp: add(d, -7), ArrowDown: add(d, 7), PageUp: addMonth(d, -1), PageDown: addMonth(d, 1), Home: add(d, -weekday), End: add(d, 6 - weekday) }[e.key]
    if (!next) return
    e.preventDefault()
    go(next)
  }
  const onPointerUp = (e: PointerEvent) => {
    const from = swipe.current
    swipe.current = null
    if (!from || e.pointerType !== 'touch') return
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y]
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) onMonthChange(addMonth(first, dx < 0 ? 1 : -1))
  }
  const text = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options)
  const title = text({ month: 'long', year: 'numeric' }).format(first)
  return (
    <div className={cn('@container min-w-0', className)}>
      <div className="mb-3 flex items-center gap-1">
        <p aria-live="polite" className="mr-auto text-lead font-semibold">{title}</p>
        <Button variant="soft" size="sm" onClick={() => { onMonthChange(now); setFocused(today) }}>{t.today}</Button>
        <Button variant="plain" size="icon-sm" aria-label={t.previousMonth} onClick={() => onMonthChange(addMonth(first, -1))}><ChevronLeft aria-hidden /></Button>
        <Button variant="plain" size="icon-sm" aria-label={t.nextMonth} onClick={() => onMonthChange(addMonth(first, 1))}><ChevronRight aria-hidden /></Button>
      </div>
      <div
        ref={grid}
        role="grid"
        aria-label={`${label}, ${title}`}
        className="touch-pan-y overflow-hidden rounded-panel border border-line bg-surface"
        onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={onPointerUp}
      >
        <div role="row" className="grid grid-cols-7 border-b border-line text-center text-caption text-ink-2">
          {days.slice(0, 7).map((d) => <span key={d.getDay()} role="columnheader" aria-label={text({ weekday: 'long' }).format(d)} className="py-1.5">{text({ weekday: 'short' }).format(d)}</span>)}
        </div>
        {Array.from({ length: weeks }, (_, w) => (
          <div key={w} role="row" className="grid grid-cols-7 border-b border-line last:border-0">
            {days.slice(w * 7, w * 7 + 7).map((d) => {
              const key = dayKey(d)
              const list = entries.filter((e) => e.date === key)
              const off = holiday?.(key)
              const on = selected === key
              return (
                <button
                  key={key}
                  type="button"
                  // avlu-izin: gün hücresi takvim ızgarasının parçası; oklarla gezilir
                  role="gridcell"
                  data-day={key}
                  aria-selected={on}
                  aria-current={key === today ? 'date' : undefined}
                  title={off}
                  tabIndex={key === stop ? 0 : -1}
                  onFocus={() => setFocused(key)}
                  onKeyDown={(e) => onKeyDown(e, d)}
                  onClick={() => { onSelect(key); if (!inMonth(d)) go(d) }}
                  className={cn(
                    'flex min-h-13 min-w-0 cursor-pointer flex-col items-center gap-1 border-r border-line p-1 text-left last:border-0 hover:bg-sunken/60 focus-visible:-outline-offset-2 @2xl:min-h-24 @2xl:items-stretch @2xl:p-1.5',
                    !inMonth(d) && 'bg-sunken/50 text-ink-2',
                    // Tatil yalnız renkle değil dokuyla da ayrılır.
                    off && 'bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--avlu-line)_5px_6px)]',
                    on && 'bg-accent-soft hover:bg-accent-soft',
                  )}
                >
                  <span className="sr-only">{text({ weekday: 'long' }).format(d)}, </span>
                  <span className={cn('grid size-6 shrink-0 place-items-center self-center rounded-full text-caption tabular-nums @2xl:self-start', key === today && 'bg-accent font-semibold text-accent-ink')}>{d.getDate()}</span>
                  <span className="sr-only"> {text({ month: 'long' }).format(d)}{off && `, ${off}`}</span>
                  {list.length > 0 && <span className="flex gap-0.5 @2xl:hidden" aria-hidden>{list.slice(0, 3).map((e, i) => <span key={i} className={cn('size-1.5 rounded-full', dots[e.tone ?? 'accent'])} />)}</span>}
                  {list.length > 0 && <span className="sr-only @2xl:hidden">{list.map((e) => e.label).join(', ')}</span>}
                  <span className="hidden space-y-0.5 @2xl:block">
                    {list.slice(0, list.length > 3 ? 2 : 3).map((e, i) => <span key={i} className={cn('block truncate rounded-sm px-1.5 py-px text-caption', tones[e.tone ?? 'accent'])}>{e.label}</span>)}
                    {list.length > 3 && <span className="block px-1.5 text-caption text-ink-2">{t.moreItems(list.length - 2)}</span>}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
