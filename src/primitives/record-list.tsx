'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { nodeText } from '../lib/text.ts'
import { Button } from './button.tsx'
import { CheckMark } from './checkbox.tsx'

export interface RecordItem {
  id: string
  title: ReactNode
  description?: ReactNode
  /** Solda: `Avatar`, `IconTile` ya da simge */
  leading?: ReactNode
  /** Sağdaki kısa bilgi: tutar, tarih, durum. Dar yerde adın altına iner */
  meta?: ReactNode
  /** En sağda: `RowActions` ya da tek düğme */
  actions?: ReactNode
  href?: string
  /** Next.js: `render={<Link href="…" />}` */
  render?: ReactElement
  onSelect?: () => void
  /** Yeni ya da okunmamış: ad kalınlaşır, başına nokta gelir */
  unread?: boolean
  /** Yan panelde açık olan satır */
  current?: boolean
}

/** Satırın tamamı tıklanır ama tek bir bağlantı ya da düğmedir; içindeki diğer düğmeler onun üstünde durur. */
function Title({ item }: { item: RecordItem }) {
  const interactive = item.href || item.render || item.onSelect
  return useRender({
    render: item.render,
    defaultTagName: item.href ? 'a' : interactive ? 'button' : 'span',
    props: mergeProps<'a'>(
      item.href ? { href: item.href } : item.onSelect && !item.render ? ({ type: 'button' } as object) : {},
      {
        'aria-current': item.current ? 'true' : undefined,
        onClick: item.onSelect,
        className: cn('min-w-0 truncate text-left text-small', item.unread ? 'font-semibold' : 'font-medium', interactive && 'cursor-pointer rounded-sm after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent'),
        children: item.title,
      },
    ),
  })
}

/**
 * Kayıt listesi. Ad en son kısalır: önce sağdaki bilgi alta iner, sonra açıklama kesilir.
 * Sütunlar karşılaştırılacaksa `DataTable` kullan. `selected` verilince satırlar seçilir ve toplu eylem çıkar.
 */
export function RecordList({ label, items, selected, onSelectedChange, bulkActions, className }: {
  label: string
  items: RecordItem[]
  selected?: readonly string[]
  onSelectedChange?: (ids: string[]) => void
  /** Seçim varken üst satırda çıkan düğmeler */
  bulkActions?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const selectable = selected !== undefined && onSelectedChange !== undefined
  const count = selected?.length ?? 0
  const toggle = (id: string) => onSelectedChange?.(selected?.includes(id) ? selected.filter((x) => x !== id) : [...(selected ?? []), id])
  return (
    <div className={cn('@container min-w-0', className)}>
      {selectable && (
        <div className="flex min-h-13 flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-2 py-1.5 text-small">
          <CheckMark aria-label={t.selectAll} checked={count > 0 && count === items.length} indeterminate={count > 0 && count < items.length} onCheckedChange={() => onSelectedChange(count === items.length ? [] : items.map((i) => i.id))} />
          <span role="status" className={cn('tabular-nums', !count && 'text-ink-2')}>{count ? t.selected(count) : t.selectAll}</span>
          {count > 0 && <div className="ml-auto flex flex-wrap items-center gap-2">{bulkActions}<Button size="sm" variant="plain" onClick={() => onSelectedChange([])}>{t.clearSelection}</Button></div>}
        </div>
      )}
      <ul aria-label={label} className="border-y border-line">
        {items.map((i) => {
          const on = selected?.includes(i.id)
          return (
            <li key={i.id} className={cn('relative flex min-h-14 items-center gap-3 border-b border-line px-2 py-2.5 transition-colors last:border-0', (i.href || i.render || i.onSelect) && 'hover:bg-sunken/60', (on || i.current) && 'bg-accent-soft hover:bg-accent-soft')}>
              {selectable && <span className="relative z-1 flex"><CheckMark aria-label={t.selectRow(nodeText(i.title))} checked={on} onCheckedChange={() => toggle(i.id)} /></span>}
              {i.leading && <span className="shrink-0 text-ink-2 [&>svg]:size-5">{i.leading}</span>}
              <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-1 @md:flex-row @md:items-center @md:justify-between">
                <div className="min-w-0 @md:flex-1">
                  <span className="flex min-w-0 items-center gap-2">
                    {i.unread && <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden />}
                    <Title item={i} />
                    {i.unread && <span className="sr-only">({t.unread})</span>}
                  </span>
                  {i.description && <p className="truncate text-caption text-ink-2">{i.description}</p>}
                </div>
                {i.meta && <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-caption text-ink-2 tabular-nums @md:shrink-0 @md:gap-x-4 @md:justify-end">{i.meta}</div>}
              </div>
              {i.actions && <span className="relative z-1 flex shrink-0 items-center">{i.actions}</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
