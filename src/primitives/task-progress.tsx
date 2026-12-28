'use client'
import { Check, ChevronRight, CircleAlert, CircleDashed, LoaderCircle, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useFormat, useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'
import { Progress } from './progress.tsx'

export interface TaskStep {
  label: ReactNode
  state: 'waiting' | 'running' | 'done' | 'error' | 'skipped'
  /** "12 fatura", ya da hatada ne yapılacağı */
  detail?: ReactNode
}

/** Hızlı değişen yazıyı okunacak kadar tutar; arada gelenler atlanır, sonuncusu mutlaka görünür. */
function useSteady(text: string, hold = 900) {
  const [shown, setShown] = useState(text)
  const since = useRef(0)
  useEffect(() => {
    if (text === shown) return
    const wait = Math.max(0, since.current + hold - Date.now())
    const timer = setTimeout(() => { since.current = Date.now(); setShown(text) }, wait)
    return () => clearTimeout(timer)
  }, [text, shown, hold])
  return shown
}

function Elapsed({ since }: { since: number }) {
  const format = useFormat()
  const [now, setNow] = useState(since)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [since])
  // İlk üç saniyede sayaç göstermek kısa işi uzun gösterir.
  return now - since < 3000 ? null : <span className="text-ink-2 tabular-nums" aria-hidden>{format.duration(now - since)}</span>
}

const icons = {
  waiting: <CircleDashed className="text-ink-2" />,
  running: <LoaderCircle className="animate-spin text-accent motion-reduce:animate-none" />,
  done: <Check className="text-ok" />,
  error: <CircleAlert className="text-danger" />,
  skipped: <SkipForward className="text-ink-2" />,
}

/**
 * Birkaç saniyeden uzun süren iş: içe aktarma, rapor, yapay zekâ yanıtı. Şu an ne yapıldığını ve ne kadar geçtiğini söyler.
 * Biten adımlar tek satırda toplanır. İş bitince bunu kaldır, sonucu göster.
 */
export function TaskProgress({ title, status, startedAt, value, steps, onStop, className }: {
  title: ReactNode
  /** Şu an yapılan: "Faturalar okunuyor" */
  status: string
  /** `Date.now()`; verilirse geçen süre yazar */
  startedAt?: number
  /** 0-1. Ölçülmüyorsa verme */
  value?: number
  steps?: TaskStep[]
  onStop?: () => void
  className?: string
}) {
  const t = useLabels()
  const shown = useSteady(status)
  const finished = steps?.filter((s) => s.state === 'done') ?? []
  const rest = steps?.filter((s) => s.state !== 'done') ?? []
  const row = (s: TaskStep, i: number) => (
    <li key={i} className="flex gap-2.5 py-1 text-small [&_svg]:size-4">
      <span className="flex h-[1lh] shrink-0 items-center" aria-hidden>{icons[s.state]}</span>
      <span className={cn('min-w-0', s.state === 'waiting' && 'text-ink-2')}>
        {s.label}
        <span className="sr-only"> ({t[({ waiting: 'statusWaiting', running: 'statusRunning', done: 'statusDone', error: 'statusError', skipped: 'statusSkipped' } as const)[s.state]]})</span>
        {s.detail && <span className={cn('block text-caption', s.state === 'error' ? 'text-danger' : 'text-ink-2')}>{s.detail}</span>}
      </span>
    </li>
  )
  return (
    <section className={cn('min-w-0 rounded-panel border border-line bg-surface p-panel', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-body font-semibold">{title}</h2>
          <p className="flex flex-wrap gap-x-3 text-small"><span role="status">{shown}</span>{startedAt !== undefined && <Elapsed since={startedAt} />}</p>
        </div>
        {onStop && <Button size="sm" variant="soft" onClick={onStop}>{t.stop}</Button>}
      </div>
      <Progress className="mt-3" hideLabel label={typeof title === 'string' ? title : shown} value={value === undefined ? null : value * 100} />
      {steps && steps.length > 0 && (
        <div className="mt-3">
          {finished.length > 1 ? (
            <details className="group">
              <summary className="flex cursor-pointer items-center gap-2.5 rounded-sm py-1 text-small text-ink-2 hover:text-ink pointer-coarse:min-h-11 [&_svg]:size-4">
                <ChevronRight className="transition-transform duration-base group-open:rotate-90" aria-hidden />{t.stepsDone(finished.length)}
              </summary>
              <ul className="pl-6.5">{finished.map(row)}</ul>
            </details>
          ) : <ul>{finished.map(row)}</ul>}
          <ul>{rest.map(row)}</ul>
        </div>
      )}
    </section>
  )
}
