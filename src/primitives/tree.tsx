'use client'
import { ChevronRight } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLocale } from '../lib/provider.tsx'
import { fold } from '../lib/text.ts'

export interface TreeItem {
  id: string
  /** Görünen ad; harfle aramada da kullanılır */
  label: string
  icon?: ReactNode
  /** Sağdaki küçük bilgi: sayı, tarih */
  hint?: ReactNode
  children?: TreeItem[]
}

interface Row { item: TreeItem; level: number; parent?: string }

/** İç içe liste: klasörler, kategoriler, ekip yapısı. Oklarla gezilir, → açar, ← kapatır, harfe basınca o ada gider. */
export function Tree({ label, items, selected, onSelect, defaultOpen = [], className }: {
  label: string
  items: TreeItem[]
  selected?: string
  onSelect: (id: string) => void
  defaultOpen?: string[]
  className?: string
}) {
  const locale = useLocale()
  const root = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen))
  const [active, setActive] = useState(selected ?? items[0]?.id)
  const rows: Row[] = []
  const walk = (list: TreeItem[], level: number, parent?: string) => {
    for (const item of list) {
      rows.push({ item, level, parent })
      if (item.children && open.has(item.id)) walk(item.children, level + 1, item.id)
    }
  }
  walk(items, 1)
  // Klasör kapanınca içindeki etkin satır kaybolur; sekmeyle girilecek bir satır her zaman kalmalı.
  const current = rows.some((r) => r.item.id === active) ? active : rows[0]?.item.id
  const toggle = (id: string, on = !open.has(id)) => setOpen((o) => { const n = new Set(o); if (on) n.add(id); else n.delete(id); return n })
  const focus = (id: string | undefined) => {
    if (!id) return
    setActive(id)
    root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const at = rows.findIndex((r) => r.item.id === current)
    const row = rows[at]
    if (!row || e.ctrlKey || e.metaKey || e.altKey) return
    const { item } = row
    if (e.key === 'ArrowDown') focus(rows[at + 1]?.item.id)
    else if (e.key === 'ArrowUp') focus(rows[at - 1]?.item.id)
    else if (e.key === 'Home') focus(rows[0]?.item.id)
    else if (e.key === 'End') focus(rows.at(-1)?.item.id)
    else if (e.key === 'ArrowRight' && item.children) { if (open.has(item.id)) focus(item.children[0]?.id); else toggle(item.id, true) }
    else if (e.key === 'ArrowLeft') { if (item.children && open.has(item.id)) toggle(item.id, false); else focus(row.parent) }
    else if (e.key === 'Enter' || e.key === ' ') onSelect(item.id)
    else if (e.key.length === 1) {
      const key = fold(e.key, locale)
      focus([...rows.slice(at + 1), ...rows.slice(0, at)].find((r) => fold(r.item.label, locale).startsWith(key))?.item.id)
    } else return
    e.preventDefault()
  }
  return (
    <ul ref={root} role="tree" aria-label={label} onKeyDown={onKeyDown} className={cn('min-w-0', className)}>
      {rows.map(({ item, level }) => {
        const branch = item.children !== undefined
        const expanded = branch ? open.has(item.id) : undefined
        return (
          <li
            key={item.id}
            role="treeitem"
            data-id={item.id}
            aria-level={level}
            aria-expanded={expanded}
            aria-selected={selected === item.id}
            tabIndex={item.id === current ? 0 : -1}
            onFocus={() => setActive(item.id)}
            onClick={() => { onSelect(item.id); if (branch) toggle(item.id) }}
            className={cn('flex min-h-control-sm cursor-pointer items-center gap-2 rounded-lg pr-3 text-small select-none hover:bg-sunken focus-visible:-outline-offset-2 [&>svg]:size-4 [&>svg]:shrink-0', selected === item.id && 'bg-accent-soft font-medium text-accent hover:bg-accent-soft')}
            style={{ paddingLeft: `${0.5 + (level - 1) * 1.25}rem` }}
          >
            {branch ? <ChevronRight className={cn('text-ink-2 transition-transform duration-base', expanded && 'rotate-90')} aria-hidden /> : <span className="w-4 shrink-0" />}
            {item.icon}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.hint && <span className="shrink-0 text-caption font-normal text-ink-2 tabular-nums">{item.hint}</span>}
          </li>
        )
      })}
    </ul>
  )
}
