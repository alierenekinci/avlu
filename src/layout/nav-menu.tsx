'use client'
import { NavigationMenu as Base } from '@base-ui/react/navigation-menu'
import { ChevronDown } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export interface NavMenuLink {
  label: string
  /** Tek kısa cümle: ne işe yaradığı */
  text?: string
  icon?: ReactNode
  href: string
  /** Next.js: `render={<Link href="…" />}` */
  render?: ReactElement
}

export interface NavMenuItem {
  label: string
  href?: string
  render?: ReactElement
  /** Verilirse açılan panel. Tek grupta panel daralır */
  groups?: { title?: string; links: NavMenuLink[] }[]
  /** Panelin sağındaki tek öne çıkan içerik */
  feature?: ReactNode
}

const topClass = 'flex h-10 cursor-pointer items-center gap-1 rounded-full px-3.5 text-small whitespace-nowrap text-ink-2 transition-colors hover:text-ink data-popup-open:bg-sunken data-popup-open:text-ink pointer-coarse:h-11'

/**
 * Geniş ekran üst menüsü. Panel üzerine gelince, tıklayınca ve klavyeyle açılır; Esc kapatır, imleç panele giderken kapanmaz.
 * Telefonda çizilmez: orada aynı bağlantıları `Sheet` içinde listele (`navbar` bölümü ikisini birden yapar).
 */
export function NavMenu({ label, items, align = 'center', className }: { label: string; items: NavMenuItem[]; align?: 'start' | 'center' | 'end'; className?: string }) {
  return (
    <Base.Root aria-label={label} className={cn('min-w-max', className)}>
      <Base.List className="flex items-center">
        {items.map((i) => (
          <Base.Item key={i.label}>
            {i.groups ? (
              <>
                <Base.Trigger className={topClass}>
                  {i.label}
                  <Base.Icon className="transition-transform duration-base data-popup-open:rotate-180"><ChevronDown className="size-3.5" aria-hidden /></Base.Icon>
                </Base.Trigger>
                <Base.Content className="h-full w-max max-w-(--available-width) p-3 transition-opacity duration-base data-ending-style:opacity-0 data-starting-style:opacity-0">
                  <div className="flex gap-3">
                    {i.groups.map((g, n) => (
                      <div key={n} className="w-68">
                        {g.title && <p className="px-3 pt-2 pb-1 text-caption font-medium text-ink-2">{g.title}</p>}
                        <ul>
                          {g.links.map((l) => (
                            <li key={l.href + l.label}>
                              <Base.Link href={l.href} render={l.render} className="flex gap-3 rounded-field p-3 text-ink transition-colors hover:bg-sunken focus-visible:-outline-offset-2 [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-ink-2">
                                {l.icon}
                                <span className="min-w-0"><span className="block text-small font-medium">{l.label}</span>{l.text && <span className="block text-caption text-ink-2">{l.text}</span>}</span>
                              </Base.Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {i.feature && <div className="w-72 overflow-hidden rounded-field bg-sunken">{i.feature}</div>}
                  </div>
                </Base.Content>
              </>
            ) : (
              <Base.Link href={i.href} render={i.render} className={topClass}>{i.label}</Base.Link>
            )}
          </Base.Item>
        ))}
      </Base.List>
      <Base.Portal>
        <Base.Positioner align={align} sideOffset={8} collisionPadding={16} className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-move ease-avlu before:absolute before:inset-x-0 before:-top-2 before:h-2 data-instant:transition-none">
          <Base.Popup data-avlu="" className="relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-popup bg-surface text-ink shadow-float outline-1 outline-line transition-[opacity,scale,width,height] duration-move ease-avlu data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-fast data-starting-style:scale-98 data-starting-style:opacity-0">
            <Base.Viewport className="relative size-full overflow-hidden" />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
