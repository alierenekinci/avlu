'use client'
import { Tabs as Base } from '@base-ui/react/tabs'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export interface TabItem<K extends string = string> {
  value: K
  label: ReactNode
  /** Adın yanında küçük sayı */
  count?: ReactNode
  content?: ReactNode
}

/**
 * Sekmeler. Dar ekranda şerit yatay kayar ve seçili sekme görünür alana gelir.
 * `segmented` 2-4 kısa seçenek, `line` daha çok sekme içindir.
 */
export function Tabs<K extends string>({ items, value, defaultValue, onValueChange, label, variant = 'segmented', className, listClassName }: {
  items: TabItem<K>[]
  value?: K
  defaultValue?: K
  onValueChange?: (value: NoInfer<K>) => void
  /** Ekran okuyucu için sekme grubunun adı */
  label: string
  variant?: 'segmented' | 'line'
  className?: string
  listClassName?: string
}) {
  const list = useRef<HTMLDivElement>(null)
  const last = useRef<Element | null>(null)
  useEffect(() => {
    const box = list.current
    const tab = box?.querySelector('[role="tab"][aria-selected="true"]')
    if (!box || !tab || tab === last.current) return
    last.current = tab
    const a = box.getBoundingClientRect()
    const b = tab.getBoundingClientRect()
    if (b.left < a.left || b.right > a.right) box.scrollLeft += b.left + b.width / 2 - (a.left + a.width / 2)
  })
  return (
    <Base.Root
      value={value}
      defaultValue={defaultValue ?? (value === undefined ? items[0]?.value : undefined)}
      onValueChange={(v) => onValueChange?.(v as K)}
      className={cn('min-w-0', className)}
    >
      <Base.List
        ref={list}
        data-avlu-part={variant === 'line' ? 'tabs' : undefined}
        aria-label={label}
        activateOnFocus
        className={cn(
          'avlu-fade-x relative flex w-fit max-w-full [scrollbar-width:none] overflow-x-auto',
          variant === 'segmented' && 'rounded-button bg-sunken p-1',
          variant === 'line' && 'w-full gap-6 border-b border-line',
          listClassName,
        )}
      >
        {items.map((i) => (
          <Base.Tab
            key={i.value}
            value={i.value}
            className={cn(
              'z-1 flex h-control-sm shrink-0 cursor-pointer items-center gap-1.5 text-small font-medium whitespace-nowrap text-ink-2 transition-colors hover:text-ink data-active:text-ink',
              'focus-visible:-outline-offset-2',
              variant === 'segmented' && 'rounded-button-inner px-4',
              variant === 'line' && 'h-control justify-center rounded-sm pointer-coarse:min-w-11',
            )}
          >
            {i.label}
            {i.count != null && <span className="font-normal text-ink-2 tabular-nums">{i.count}</span>}
          </Base.Tab>
        ))}
        <Base.Indicator
          className={cn(
            'absolute left-0 w-(--active-tab-width) translate-x-(--active-tab-left) transition-[translate,width] duration-move ease-avlu',
            variant === 'segmented' && 'top-1 bottom-1 rounded-button-inner bg-surface shadow-sm outline-1 outline-line',
            variant === 'line' && 'bottom-0 h-0.5 bg-ink',
          )}
        />
      </Base.List>
      {items.some((i) => i.content !== undefined) &&
        items.map((i) => (
          <Base.Panel key={i.value} value={i.value} className="mt-5 min-w-0">
            {i.content}
          </Base.Panel>
        ))}
    </Base.Root>
  )
}
