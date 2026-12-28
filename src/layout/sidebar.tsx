'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { Ellipsis } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Menu, type MenuEntry } from '../primitives/menu.tsx'
import { Tooltip } from '../primitives/popover.tsx'

export interface NavItem {
  label: string
  icon: ReactNode
  href?: string
  onSelect?: () => void
  /** Aynı anda yalnız bir öğe */
  current?: boolean
  /** Sayı ya da kısa durum. Simge şeridinde noktaya döner, sayı ipucunda yazar */
  badge?: ReactNode
  /** Satırın "⋯" menüsü: üzerine gelince ve odakta çıkar, dokunmatikte hep görünür */
  actions?: MenuEntry[]
  /** Yönlendirici bağlantısı: `render={<Link href="/siparisler" />}` */
  render?: ReactElement
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

function NavLink({ item, narrow, onNavigate }: { item: NavItem; narrow?: boolean; onNavigate?: () => void }) {
  const t = useLabels()
  const badge = item.badge != null && item.badge !== 0
  const actions = !narrow && item.actions && item.actions.length > 0
  const link = useRender({
    render: item.render,
    defaultTagName: item.href ? 'a' : 'button',
    props: mergeProps<'a'>(
      item.href ? { href: item.href } : item.render ? {} : ({ type: 'button' } as object),
      {
        'aria-current': item.current ? 'page' : undefined,
        'aria-label': narrow ? `${item.label}${badge ? ` ${nodeLabel(item.badge)}` : ''}` : undefined,
        onClick: () => { item.onSelect?.(); onNavigate?.() },
        className: cn(
          'flex h-control w-full cursor-pointer items-center gap-3 rounded-field px-3 text-left text-small transition-colors [&_svg]:size-[1.125rem] [&_svg]:shrink-0',
          item.current ? 'bg-accent-soft font-medium text-accent' : 'text-ink-2 hover:bg-sunken hover:text-ink',
          narrow && 'relative justify-center px-0',
          actions && 'pointer-coarse:pr-12',
        ),
        children: (
          <>
            {item.icon}
            {!narrow && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
            {badge && (narrow
              ? <span className="absolute top-1.5 right-2.5 size-2 rounded-full bg-accent ring-2 ring-surface" aria-hidden />
              : <span className={cn('text-caption tabular-nums', actions && 'group-focus-within:invisible group-hover:invisible pointer-coarse:visible')}>{item.badge}</span>)}
          </>
        ),
      },
    ),
  })
  if (narrow) return <li><Tooltip content={<>{item.label}{badge && <span className="opacity-80"> {item.badge}</span>}</>} side="right" delay={0}>{link}</Tooltip></li>
  if (!actions) return <li>{link}</li>
  return (
    <li className="group relative">
      {link}
      <span className="absolute inset-y-0 right-1 flex items-center opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100">
        <Menu
          trigger={<button type="button" aria-label={t.rowActions(item.label)} className="grid size-7 cursor-pointer place-items-center rounded-lg text-ink-2 hover:bg-line hover:text-ink pointer-coarse:size-11"><Ellipsis className="size-4" aria-hidden /></button>}
          items={item.actions!}
        />
      </span>
    </li>
  )
}

const nodeLabel = (n: ReactNode) => (typeof n === 'string' || typeof n === 'number' ? String(n) : '')

/** Menü listesi. AppShell hem kenar çubuğunda hem telefondaki menüde aynı listeyi çizer. */
export function Sidebar({ groups, label, narrow, onNavigate }: {
  groups: NavGroup[]
  /** Ekran okuyucu için, ör. "Ana menü" */
  label: string
  narrow?: boolean
  onNavigate?: () => void
}) {
  return (
    <nav aria-label={label} className="space-y-5">
      {groups.map((g, i) => (
        <div key={i}>
          {g.label && (narrow ? <hr className="mx-3 mb-3 border-line" /> : <p className="px-3 pb-1.5 text-caption font-medium text-ink-2">{g.label}</p>)}
          <ul className="space-y-0.5">
            {g.items.map((item) => <NavLink key={item.label} item={item} narrow={narrow} onNavigate={onNavigate} />)}
          </ul>
        </div>
      ))}
    </nav>
  )
}
