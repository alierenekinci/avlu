'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { Ellipsis } from 'lucide-react'
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Menu } from '../primitives/menu.tsx'

export interface NavTab {
  label: string
  href?: string
  /** Next.js: `render={<Link href="…" />}` */
  render?: ReactElement
  onSelect?: () => void
  current?: boolean
  count?: ReactNode
}

const tabClass = 'inline-flex h-control-sm shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-small font-medium whitespace-nowrap text-ink-2 transition-colors hover:bg-sunken hover:text-ink aria-[current=page]:bg-sunken aria-[current=page]:text-ink'

function Tab({ item }: { item: NavTab }) {
  return useRender({
    render: item.render,
    defaultTagName: item.href ? 'a' : 'button',
    props: mergeProps<'a'>(item.href ? { href: item.href } : item.render ? {} : ({ type: 'button' } as object), {
      'aria-current': item.current ? 'page' : undefined,
      onClick: item.onSelect,
      className: tabClass,
      children: <>{item.label}{item.count != null && <span className="font-normal text-ink-2 tabular-nums">{item.count}</span>}</>,
    }),
  })
}

/**
 * Birbirine komşu sayfalar arasında geçiş (Siparişler, İadeler, Kargo). Her sekme ayrı bir adrestir.
 * Aynı sayfanın bölümleri için `Tabs` kullan. Sığmayan sekmeler "⋯" içine girer; bulunulan sayfa hep görünür.
 */
export function NavTabs({ label, items, className }: { label: string; items: NavTab[]; className?: string }) {
  const t = useLabels()
  const box = useRef<HTMLUListElement>(null)
  const [fit, setFit] = useState(items.length)
  const names = items.map((i) => i.label).join('|')
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const widths = [...el.children].map((c) => (c as HTMLElement).offsetWidth + 4)
      const total = widths.reduce((a, b) => a + b, 0)
      if (total <= el.clientWidth + 4) { setFit(widths.length); return }
      let room = el.clientWidth - 48 // "⋯" düğmesinin yeri
      let n = 0
      while (n < widths.length && (room -= widths[n]!) >= 0) n++
      setFit(Math.max(1, n))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [names])
  const at = items.findIndex((i) => i.current)
  const shown = items.slice(0, fit)
  // Bulunulan sayfa taşan bölümdeyse son görünen sekmenin yerini alır.
  if (at >= fit && at >= 0) shown[shown.length - 1] = items[at]!
  const rest = items.filter((i) => !shown.includes(i))
  return (
    <nav aria-label={label} className={cn('relative min-w-0', className)}>
      {/* Görünmeyen eş: genişlikler buradan ölçülür, ekrandaki şerit titremez. */}
      <ul ref={box} aria-hidden inert className="invisible absolute inset-x-0 flex gap-1 overflow-hidden">
        {items.map((i) => <li key={i.label} className={tabClass}>{i.label}{i.count != null && <span>{i.count}</span>}</li>)}
      </ul>
      <ul className="flex gap-1">
        {shown.map((i) => <li key={i.label}><Tab item={i} /></li>)}
        {rest.length > 0 && (
          <li>
            <Menu
              trigger={<button type="button" aria-label={t.more} className={cn(tabClass, 'w-control-sm justify-center px-0 [&_svg]:size-4')}><Ellipsis aria-hidden /></button>}
              items={rest.map((i) => ({ label: i.label, hint: i.count, href: i.href, render: i.render, onSelect: i.onSelect }))}
            />
          </li>
        )}
      </ul>
    </nav>
  )
}
