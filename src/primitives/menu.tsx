'use client'
import { Menu as Base } from '@base-ui/react/menu'
import { Check, ChevronRight, Ellipsis } from 'lucide-react'
import { Fragment, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { useMedia } from '../lib/use-media.ts'
import { Button } from './button.tsx'
import { itemClass, popupClass } from './popup.ts'

export interface MenuEntry {
  label: ReactNode
  icon?: ReactNode
  /** Sağda küçük bilgi: sayı ya da `<Kbd />` */
  hint?: ReactNode
  onSelect?: () => void
  /** Verilirse bağlantı olur */
  href?: string
  /** Next.js: `render={<Link href="…" />}` */
  render?: ReactElement
  /** Silen ya da geri alınamayan iş. Nerede yazarsan yaz, sona iner ve çizgiyle ayrılır */
  danger?: boolean
  disabled?: boolean
  /** Verilirse aç/kapat öğesi olur, açıkken işaretlidir */
  checked?: boolean
  /** Alt menü. Telefonda yana açılmaz, aynı listede başlığıyla durur */
  items?: MenuEntry[]
  /** Bu öğeden önce ayraç çizer */
  separated?: boolean
}

const popup = cn(popupClass, 'max-h-(--available-height) max-w-[calc(100vw-1.5rem)] min-w-52 overflow-y-auto overscroll-contain')

function Entries({ items, flat }: { items: MenuEntry[]; flat: boolean }) {
  const sorted = [...items.filter((i) => !i.danger), ...items.filter((i) => i.danger)]
  return sorted.map((i, n) => {
    const className = cn(itemClass, i.danger && 'text-danger data-highlighted:bg-danger-soft')
    const content = <>{i.icon}<span className="min-w-0 flex-1">{i.label}</span>{i.hint != null && <span className="shrink-0 text-caption text-ink-2 tabular-nums">{i.hint}</span>}</>
    return (
      <Fragment key={n}>
        {n > 0 && (i.separated || (i.danger && !sorted[n - 1]!.danger)) && <div role="separator" className="mx-3 my-1.5 h-px bg-line" />}
        {i.items && flat ? (
          <Base.Group>
            <Base.GroupLabel className="px-3 pt-2 pb-1 text-caption font-medium text-ink-2">{i.label}</Base.GroupLabel>
            <Entries items={i.items} flat />
          </Base.Group>
        ) : i.items ? (
          <Base.SubmenuRoot>
            <Base.SubmenuTrigger className={cn(className, 'data-popup-open:bg-sunken')}>{content}<ChevronRight className="text-ink-2" aria-hidden /></Base.SubmenuTrigger>
            <Base.Portal>
              <Base.Positioner sideOffset={2} alignOffset={-6} collisionPadding={12} className="z-50 outline-none">
                <Base.Popup data-avlu="" className={popup}><Entries items={i.items} flat={false} /></Base.Popup>
              </Base.Positioner>
            </Base.Portal>
          </Base.SubmenuRoot>
        ) : i.checked !== undefined ? (
          <Base.CheckboxItem checked={i.checked} disabled={i.disabled} onCheckedChange={i.onSelect} className={className}>
            {content}
            <span className="w-4 shrink-0"><Base.CheckboxItemIndicator><Check className="text-accent" aria-hidden /></Base.CheckboxItemIndicator></span>
          </Base.CheckboxItem>
        ) : i.href || i.render ? (
          <Base.LinkItem href={i.href} render={i.render} onClick={i.onSelect} className={className}>{content}</Base.LinkItem>
        ) : (
          <Base.Item disabled={i.disabled} onClick={i.onSelect} className={className}>{content}</Base.Item>
        )}
      </Fragment>
    )
  })
}

export function Menu({ trigger, items, align = 'end' }: {
  trigger: ReactElement
  items: MenuEntry[]
  align?: 'start' | 'center' | 'end'
}) {
  const flat = useMedia('(max-width: 39.99rem)')
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner align={align} sideOffset={6} collisionPadding={12} className="z-50 outline-none">
          <Base.Popup data-avlu="" className={popup}><Entries items={items} flat={flat} /></Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

/** Liste ya da tablo satırının "⋯" menüsü. */
export function RowActions({ name, items }: {
  /** Satırın adı; ekran okuyucu "S-1064 işlemleri" der */
  name: string
  items: MenuEntry[]
}) {
  const t = useLabels()
  return <Menu trigger={<Button variant="plain" size="icon-sm" aria-label={t.rowActions(name)}><Ellipsis aria-hidden /></Button>} items={items} />
}
