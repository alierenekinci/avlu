'use client'
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { Fragment, useDeferredValue, useId, useMemo, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels, useLocale } from '../lib/provider.tsx'
import { fold, nodeText } from '../lib/text.ts'
import { Button } from './button.tsx'
import { CheckMark } from './checkbox.tsx'
import { SearchField } from './search-field.tsx'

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

/** Dar yerde satır karta döner: ilk sütun başlık, gerisi "ad: değer" satırı, adsız sütun (eylem) sağ üst köşe. */
const card = {
  row: '@max-xl:relative @max-xl:block @max-xl:px-panel @max-xl:py-3',
  cell: '@max-xl:flex @max-xl:justify-between @max-xl:gap-6 @max-xl:px-0 @max-xl:py-1 @max-xl:text-right @max-xl:first:pl-0 @max-xl:last:pr-0 @max-xl:before:shrink-0 @max-xl:before:text-ink-2 @max-xl:before:content-[attr(data-label)]',
  title: '@max-xl:justify-start @max-xl:pr-24 @max-xl:text-left @max-xl:text-body @max-xl:font-semibold @max-xl:before:hidden',
  corner: '@max-xl:absolute @max-xl:top-2 @max-xl:right-2 @max-xl:before:hidden',
}

/**
 * Veri tablosu: arama (Türkçe harf duyarsız), sıralama, satır seçme, açılan ayrıntı satırı, parça parça gösterim.
 * Sığmazsa yalnız tablo yatay kayar, sayfa kaymaz. `narrow="cards"` verilirse dar yerde her satır karta döner.
 */
export function DataTable<T>({ columns, rows, rowKey, label, search, searchText, details, rowName, step = 50, empty, pinned, narrow = 'scroll', selected, onSelectedChange, bulkActions, className }: {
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
  /** Telefonda satırlar karşılaştırılmıyor, tek tek okunuyorsa `cards`. Gizlenen sütunlar da kartta görünür */
  narrow?: 'scroll' | 'cards'
  /** Verilirse satırlar seçilir; değerler `rowKey` sonuçlarıdır */
  selected?: readonly (string | number)[]
  onSelectedChange?: (keys: (string | number)[]) => void
  /** Seçim varken tablonun üstünde çıkan düğmeler */
  bulkActions?: ReactNode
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

  const cards = narrow === 'cards'
  const count = selected?.length ?? 0
  const keys = sorted.map(rowKey)
  const all = count > 0 && keys.every((k) => selected?.includes(k))
  const cellHidden = (c: Column<T>) => c.hideBelow && (cards ? (c.hideBelow === 'lg' ? '@xl:max-@3xl:hidden' : undefined) : hidden[c.hideBelow])
  const extra = (details ? 1 : 0) + (selected ? 1 : 0)
  /** Kartta sağ üst köşe doluysa (eylem ya da ayrıntı düğmesi) seçim kutusu onun soluna kayar. */
  const corner = details !== undefined || columns.some((c) => !c.header)

  if (rows.length === 0 && empty) return <>{empty}</>

  return (
    <div className={cn('@container min-w-0', className)}>
      {showSearch && (
        <SearchField
          className="px-panel pb-3"
          label={t.searchTable}
          value={query}
          onValueChange={(q) => { setQuery(q); setLimit(step) }}
          status={words.length ? t.rowsFiltered(filtered.length, rows.length) : t.rows(rows.length)}
        />
      )}
      {selected && count > 0 && (
        <div className="flex min-h-13 flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-accent-soft px-panel py-1.5 text-small">
          <span role="status" className="tabular-nums">{t.selected(count)}</span>
          <div className="ml-auto flex flex-wrap items-center gap-2">{bulkActions}<Button size="sm" variant="plain" onClick={() => onSelectedChange?.([])}>{t.clearSelection}</Button></div>
        </div>
      )}
      <div className={cn('relative overflow-x-auto focus-visible:-outline-offset-2', pinned && 'max-h-[calc(100dvh-6rem)] overflow-y-auto')} tabIndex={0} role="region" aria-label={label}>
        <table className={cn('w-full border-collapse text-small', cards && '@max-xl:block')}>
          <thead className={cards ? '@max-xl:sr-only' : undefined}>
            <tr className="border-y border-line pointer-coarse:h-12">
              {selected && (
                <th scope="col" className="w-11 pl-panel">
                  <CheckMark className="align-middle" aria-label={t.selectAll} checked={all} indeterminate={count > 0 && !all} onCheckedChange={() => onSelectedChange?.(all ? [] : keys)} />
                </th>
              )}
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
          <tbody className={cards ? '@max-xl:block' : undefined}>
            {visible.map((row) => {
              const k = rowKey(row)
              const isOpen = open.has(k)
              const detailId = `${baseId}-${k}`
              return (
                <Fragment key={k}>
                  <tr className={cn('border-b border-line last:border-0 hover:bg-sunken/60 pointer-coarse:h-12', isOpen && 'bg-sunken/60', selected?.includes(k) && 'bg-accent-soft hover:bg-accent-soft', cards && card.row)}>
                    {selected && (
                      <td className={cn('w-11 pl-panel', cards && '@max-xl:absolute @max-xl:top-3.5 @max-xl:w-auto @max-xl:p-0', cards && (corner ? '@max-xl:right-12' : '@max-xl:right-panel'))}>
                        <CheckMark
                          className="align-middle"
                          aria-label={t.selectRow(rowName?.(row) ?? String(k))}
                          checked={selected.includes(k)}
                          onCheckedChange={() => onSelectedChange?.(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k])}
                        />
                      </td>
                    )}
                    {details && (
                      <td className={cn('pl-2', cards && '@max-xl:absolute @max-xl:top-2 @max-xl:right-2 @max-xl:p-0')}>
                        <Button
                          variant="plain"
                          size="icon-sm"
                          aria-expanded={isOpen}
                          aria-controls={isOpen ? detailId : undefined}
                          aria-label={`${rowName?.(row) ?? k} ${t.details}`}
                          onClick={() => setOpen((o) => { const n = new Set(o); if (!n.delete(k)) n.add(k); return n })}
                        >
                          <ChevronDown className={cn('text-ink-2 transition-transform duration-move', isOpen && 'rotate-180')} aria-hidden />
                        </Button>
                      </td>
                    )}
                    {columns.map((c, i) => (
                      <td key={c.id} data-label={cards ? c.header : undefined} className={cn('px-3 py-2.5 align-middle first:pl-panel last:pr-panel', c.align === 'end' && 'text-right tabular-nums', cards && card.cell, cards && i === 0 && card.title, cards && !c.header && card.corner, cellHidden(c), pinned && 'whitespace-nowrap', pinned && c === columns[0] && !details && 'sticky left-0 z-1 max-w-[44vw] border-r border-line bg-surface whitespace-normal', c.className)}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                  {details && isOpen && (
                    <tr id={detailId} className={cn('border-b border-line bg-sunken/60 last:border-0', cards && '@max-xl:block')}>
                      <td colSpan={columns.length + extra} className={cn('p-0', cards && '@max-xl:block')}>
                        <div className="sticky left-0 w-[100cqw] px-panel py-4">{details(row)}</div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
            {visible.length === 0 && (
              <tr><td colSpan={columns.length + extra} className="px-panel py-10 text-center text-ink-2">{t.noMatch}</td></tr>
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
