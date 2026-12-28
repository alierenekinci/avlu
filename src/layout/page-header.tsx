'use client'
import { Ellipsis } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from '../primitives/button.tsx'
import { Menu, type MenuEntry } from '../primitives/menu.tsx'

/**
 * Uygulama ekranının başlığı. Ad, menüdeki adla aynı olmalı. `actions` içine tek dolgulu düğme koy; ikincil işleri
 * `secondary` ile ver: geniş ekranda düğme olurlar, telefonda "⋯" menüsüne girerler.
 * Adın ilk satırı düğmeyle aynı hizadadır; açıklaması ya da düğmesi olmayan ekranda da yerinden oynamaz.
 */
export function PageHeader({ title, description, breadcrumbs, actions, secondary = [], menu = [], className }: {
  title: ReactNode
  description?: ReactNode
  /** Alt sayfalarda `<Breadcrumbs />` */
  breadcrumbs?: ReactNode
  /** Asıl eylem: `<Button>Sipariş ekle</Button>` */
  actions?: ReactNode
  /** En çok iki ikincil iş: "Dışa aktar", "Yazdır" */
  secondary?: MenuEntry[]
  /** Her genişlikte "⋯" içinde duran seyrek işler: "Arşivle", "Sil" */
  menu?: MenuEntry[]
  className?: string
}) {
  const t = useLabels()
  const more = (items: MenuEntry[], className?: string) => items.length > 0 && <Menu trigger={<Button variant="outline" size="icon" className={cn('border-line', className)} aria-label={t.moreActions}><Ellipsis aria-hidden /></Button>} items={items} />
  return (
    <header data-avlu-part="header" className={className}>
      {breadcrumbs && <div className="mb-1">{breadcrumbs}</div>}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className={cn('pt-[max(0px,calc((var(--avlu-control)-1lh)/2))] text-title-3 font-semibold', !description && 'pb-[max(0px,calc((var(--avlu-control)-1lh)/2))]')}>{title}</h1>
          {description && <p className="mt-0.5 text-small text-ink-2">{description}</p>}
        </div>
        {(actions || secondary.length > 0 || menu.length > 0) && (
          <div className="flex flex-wrap gap-2 print:hidden">
            {secondary.map((s, i) => <Button key={i} variant="outline" className="max-sm:hidden" disabled={s.disabled} onClick={s.onSelect} render={s.render ?? (s.href ? <a href={s.href} /> : undefined)}>{s.icon}{s.label}</Button>)}
            {actions}
            {more([...secondary, ...menu], 'sm:hidden')}
            {more(menu, 'max-sm:hidden')}
          </div>
        )}
      </div>
    </header>
  )
}
