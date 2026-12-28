'use client'
import { Button, cn, ProgressRing, useLabels, useStored } from 'avlu-kit'
import { Check, ChevronRight, X } from 'lucide-react'
import type { ReactNode } from 'react'

export interface SetupTask {
  id: string
  title: ReactNode
  text?: ReactNode
  done: boolean
  href?: string
  onSelect?: () => void
}

/** Yeni hesabın ilk işleri. Bitenler işaretli kalır; hepsi bitince ya da kapatılınca bir daha görünmez. En çok 5 iş koy. */
export function SetupChecklist({ id, title, tasks }: { id: string; title: string; tasks: SetupTask[] }) {
  const t = useLabels()
  const [closed, setClosed, ready] = useStored(`avlu:kurulum:${id}`, false)
  const done = tasks.filter((x) => x.done).length
  if (!ready || closed || done === tasks.length) return null
  return (
    <section aria-label={title} className="rounded-panel border border-line bg-surface">
      <div className="flex items-center gap-4 px-panel py-3">
        <ProgressRing label={title} value={done} max={tasks.length}>{done}/{tasks.length}</ProgressRing>
        <h2 className="min-w-0 flex-1 text-body font-semibold">{title}</h2>
        <Button variant="plain" size="icon-sm" className="text-ink-2" aria-label={t.dismiss} onClick={() => setClosed(true)}><X aria-hidden /></Button>
      </div>
      <ol>
        {tasks.map((x) => {
          const inner = (
            <>
              <span className={cn('grid size-6 shrink-0 place-items-center rounded-full [&_svg]:size-3.5', x.done ? 'bg-ok-soft text-ok' : 'border border-line-strong')} aria-hidden>{x.done && <Check />}</span>
              <span className="min-w-0 flex-1">
                <span className={cn('block text-small font-medium', x.done && 'text-ink-2')}>{x.title}{x.done && <span className="sr-only"> ({t.stepDone})</span>}</span>
                {x.text && !x.done && <span className="block text-caption text-ink-2">{x.text}</span>}
              </span>
              {!x.done && <ChevronRight className="size-4 shrink-0 text-ink-2" aria-hidden />}
            </>
          )
          const row = 'flex w-full items-center gap-3.5 px-panel py-3 text-left'
          return (
            <li key={x.id} className="border-t border-line">
              {x.done ? <div className={row}>{inner}</div>
                : x.href ? <a href={x.href} onClick={x.onSelect} className={cn(row, 'hover:bg-sunken/60 focus-visible:-outline-offset-2')}>{inner}</a>
                  : <button type="button" onClick={x.onSelect} className={cn(row, 'cursor-pointer hover:bg-sunken/60 focus-visible:-outline-offset-2')}>{inner}</button>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
