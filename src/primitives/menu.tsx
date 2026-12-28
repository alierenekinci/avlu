'use client'
import { Menu as Base } from '@base-ui/react/menu'
import { Ellipsis } from 'lucide-react'
import { Fragment, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'
import { itemClass, popupClass } from './popup.ts'

export interface MenuEntry {
  label: ReactNode
  icon?: ReactNode
  onSelect?: () => void
  /** Verilirse bağlantı olur */
  href?: string
  danger?: boolean
  disabled?: boolean
  /** Bu öğeden önce ayraç çizer */
  separated?: boolean
}

export function Menu({ trigger, items, align = 'end' }: {
  trigger: ReactElement
  items: MenuEntry[]
  align?: 'start' | 'center' | 'end'
}) {
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner align={align} sideOffset={6} collisionPadding={12} className="z-50 outline-none">
          <Base.Popup data-avlu="" className={cn(popupClass, 'min-w-52')}>
            {items.map((i, n) => {
              const className = cn(itemClass, i.danger && 'text-danger data-highlighted:bg-danger-soft')
              const content = <>{i.icon}{i.label}</>
              return (
                <Fragment key={n}>
                  {i.separated && <div role="separator" className="mx-3 my-1.5 h-px bg-line" />}
                  {i.href ? (
                    <Base.LinkItem href={i.href} className={className}>{content}</Base.LinkItem>
                  ) : (
                    <Base.Item disabled={i.disabled} onClick={i.onSelect} className={className}>{content}</Base.Item>
                  )}
                </Fragment>
              )
            })}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

/** Liste ya da tablo satırının "⋯" menüsü. Silen öğeyi sona koy ve `separated` ile ayır. */
export function RowActions({ name, items }: {
  /** Satırın adı; ekran okuyucu "S-1064 işlemleri" der */
  name: string
  items: MenuEntry[]
}) {
  const t = useLabels()
  return <Menu trigger={<Button variant="plain" size="icon-sm" aria-label={t.rowActions(name)}><Ellipsis aria-hidden /></Button>} items={items} />
}
