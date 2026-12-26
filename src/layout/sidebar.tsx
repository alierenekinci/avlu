'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { Tooltip } from '../primitives/popover.tsx'

export interface NavItem {
  label: string
  icon: ReactNode
  href?: string
  onSelect?: () => void
  current?: boolean
  /** Sayı ya da kısa durum */
  badge?: ReactNode
  /** Yönlendirici bağlantısı: `render={<Link href="/siparisler" />}` */
  render?: ReactElement
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

function NavLink({ item, narrow, onNavigate }: { item: NavItem; narrow?: boolean; onNavigate?: () => void }) {
  const link = useRender({
    render: item.render,
    defaultTagName: item.href ? 'a' : 'button',
    props: mergeProps<'a'>(
      item.href ? { href: item.href } : item.render ? {} : ({ type: 'button' } as object),
      {
        'aria-current': item.current ? 'page' : undefined,
        'aria-label': narrow ? item.label : undefined,
        onClick: () => { item.onSelect?.(); onNavigate?.() },
        className: cn(
          'flex h-control w-full cursor-pointer items-center gap-3 rounded-field px-3 text-left text-small transition-colors [&_svg]:size-[1.125rem] [&_svg]:shrink-0',
          item.current ? 'bg-accent-soft font-medium text-accent' : 'text-ink-2 hover:bg-sunken hover:text-ink',
          narrow && 'relative justify-center px-0',
        ),
        children: (
          <>
            {item.icon}
            {!narrow && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
            {item.badge != null && (
              <span className={cn('text-caption tabular-nums', narrow && 'absolute top-0.5 right-1 rounded-full bg-accent px-1 leading-4 font-medium text-accent-ink')}>{item.badge}</span>
            )}
          </>
        ),
      },
    ),
  })
  return <li>{narrow ? <Tooltip content={item.label} side="right">{link}</Tooltip> : link}</li>
}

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
          {g.label && !narrow && <p className="px-3 pb-1.5 text-caption font-medium text-ink-2">{g.label}</p>}
          <ul className="space-y-0.5">
            {g.items.map((item) => <NavLink key={item.label} item={item} narrow={narrow} onNavigate={onNavigate} />)}
          </ul>
        </div>
      ))}
    </nav>
  )
}
