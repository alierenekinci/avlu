'use client'
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown, Search } from 'lucide-react'
import { Fragment, useDeferredValue, useId, useMemo, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels, useLocale } from '../lib/provider.tsx'
import { fold, nodeText } from '../lib/text.ts'
import { Button } from './button.tsx'

export interface Column<T> {
  id: string
  header: string
  cell: (row: T) => ReactNode
  align?: 'start' | 'end'
  /** Verilirse başlık sıralama düğmesi olur */
  sortValue?: (row: T) => string | number | null
  /** Tablo bu genişliğin altındayken sütunu gizler (ekran değil, tablonun kendi genişliği) */
  hideBelow?: 'md' | 'lg'
  className?: string
}

const hidden = { md: 'hidden @xl:table-cell', lg: 'hidden @3xl:table-cell' }

/**
 * Veri tablosu: arama (Türkçe harf duyarsız), sıralama, açılan ayrıntı satırı, parça parça gösterim.
 * Sığmazsa yalnız tablo yatay kayar, sayfa kaymaz.
 */
export function DataTable<T>({ columns, rows, rowKey, label, search, searchText, details, rowName, step = 50, empty, pinned, className }: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  /** Ekran okuyucu için tablonun adı */
  label: string
  /** Verilmezse 10 satırdan uzun tabloda arama çıkar */
  search?: boolean
  /** Hücrede görünmeyen ama aranabilmesi gereken metin */
  searchText?: (row: T) => string
  details?: (row: T) => ReactNode
  /** Ayrıntı düğmesinin adında geçer: "S-1042 ayrıntısı" */
  rowName?: (row: T) => string
  /** İlk ve her "daha fazla" ile gösterilen satır */
  step?: number
  empty?: ReactNode
  /** Çok sütunlu tablo: ilk sütun ve başlık yerinde kalır, tablo ekran boyunu aşmaz */
  pinned?: boolean
  className?: string
}) {
  const t = useLabels()
  const locale = useLocale()
  const baseId = useId()
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(step)
  const [sort, setSort] = useState<{ id: string; desc: boolean } | null>(null)
  const [open, setOpen] = useState<ReadonlySet<string | number>>(new Set())
  const deferred = useDeferredValue(query)
  const showSearch = search ?? rows.length > 10

  const index = useMemo(
    () => (showSearch ? rows.map((r) => fold(columns.map((c) => nodeText(c.cell(r))).join(' ') + ' ' + (searchText?.(r) ?? ''), locale)) : []),
    // Sütunlar çoğu zaman her çizimde yeni dizidir; metin satırlara bağlıdır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, showSearch, locale],
  )
  const words = fold(deferred, locale).split(/\s+/).filter(Boolean)
  const filtered = words.length ? rows.filter((_, i) => words.every((w) => index[i]?.includes(w))) : rows
  const sortValue = sort && columns.find((c) => c.id === sort.id)?.sortValue
  const sorted = sortValue
    ? [...filtered].sort((a, b) => {
        const x = sortValue(a)
        const y = sortValue(b)
        if (x === y) return 0
        if (x == null) return 1 // boş değer her iki yönde de sonda
        if (y == null) return -1
        const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), locale, { numeric: true })
        return sort.desc ? -d : d
      })
    : filtered
  const visible = sorted.slice(0, limit)
  const rest = sorted.length - visible.length

  if (rows.length === 0 && empty) return <>{empty}</>

  return (
    <div className={cn('@container min-w-0', className)}>
      {showSearch && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-panel pb-3">
          <label className="relative w-full max-w-72">
            <span className="sr-only">{t.searchTable}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setLimit(step) }}
              placeholder={t.searchTable}
              className="h-control w-full rounded-field bg-sunken pr-3 pl-9 text-small text-ink placeholder:text-ink-2 pointer-coarse:text-[1rem]"
            />
          </label>
          <span className="text-caption text-ink-2 tabular-nums" aria-live="polite">
            {words.length ? t.rowsFiltered(filtered.length, rows.length) : t.rows(rows.length)}
          </span>
        </div>
      )}
      <div className={cn('relative overflow-x-auto focus-visible:-outline-offset-2', pinned && 'max-h-[calc(100dvh-6rem)] overflow-y-auto')} tabIndex={0} role="region" aria-label={label}>
        <table className="w-full border-collapse text-small">
          <thead>
            <tr className="border-y border-line">
              {details && <th scope="col" className="w-11"><span className="sr-only">{t.details}</span></th>}
              {columns.map((c) => {
                const active = sort?.id === c.id
                const Icon = active ? (sort.desc ? ArrowDown : ArrowUp) : ChevronsUpDown
                return (
                  <th
                    key={c.id}
                    scope="col"
                    aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : undefined}
                    className={cn('px-3 py-2 font-medium whitespace-nowrap text-ink-2 first:pl-panel last:pr-panel', c.align === 'end' ? 'text-right' : 'text-left', c.hideBelow && hidden[c.hideBelow], pinned && 'sticky top-0 z-1 bg-surface', pinned && c === columns[0] && !details && 'left-0 z-2')}
                  >
                    {c.sortValue ? (
                      <button
                        type="button"
                        aria-label={t.sortBy(c.header)}
                        onClick={() => setSort(active ? (sort.desc ? null : { id: c.id, desc: true }) : { id: c.id, desc: false })}
                        className={cn('inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-sm hover:text-ink pointer-coarse:min-h-11', active && 'text-ink')}
                      >
                        {c.header}
                        <Icon className="size-3.5" aria-hidden />
                      </button>
                    ) : c.header}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const k = rowKey(row)
              const isOpen = open.has(k)
              const detailId = `${baseId}-${k}`
              return (
                <Fragment key={k}>
                  <tr className={cn('border-b border-line last:border-0 hover:bg-sunken/60', isOpen && 'bg-sunken/60')}>
                    {details && (
                      <td className="pl-2">
                        <Button
                          variant="plain"
                          size="icon-sm"
                          aria-expanded={isOpen}
                          aria-controls={isOpen ? detailId : undefined}
                          aria-label={`${rowName?.(row) ?? k} ${t.details}`}
                          onClick={() => setOpen((o) => { const n = new Set(o); if (!n.delete(k)) n.add(k); return n })}
                        >
                          <ChevronDown className={cn('text-ink-2 transition-transform duration-200 motion-reduce:transition-none', isOpen && 'rotate-180')} aria-hidden />
                        </Button>
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.id} className={cn('px-3 py-2.5 align-middle first:pl-panel last:pr-panel', c.align === 'end' && 'text-right tabular-nums', c.hideBelow && hidden[c.hideBelow], pinned && 'whitespace-nowrap', pinned && c === columns[0] && !details && 'sticky left-0 z-1 max-w-[44vw] border-r border-line bg-surface whitespace-normal', c.className)}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                  {details && isOpen && (
                    <tr id={detailId} className="border-b border-line bg-sunken/60 last:border-0">
                      <td colSpan={columns.length + 1} className="p-0">
                        <div className="sticky left-0 w-[100cqw] px-panel py-4">{details(row)}</div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {visible.length === 0 && (
              <tr><td colSpan={columns.length + (details ? 1 : 0)} className="px-panel py-10 text-center text-ink-2">{t.noMatch}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {rest > 0 && (
        <div className="border-t border-line p-3 text-center">
          <Button variant="soft" size="sm" onClick={() => setLimit((n) => n + step)}>{t.showMore(Math.min(step, rest))}</Button>
        </div>
      )}
    </div>
  )
}
