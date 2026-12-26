'use client'
import { Menu as Base } from '@base-ui/react/menu'
import { Fragment, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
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
