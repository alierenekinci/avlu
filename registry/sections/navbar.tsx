'use client'
import { Button, cn, NavMenu, Sheet, useLabels, type NavMenuItem } from 'avlu-kit'
import { useState, type ReactNode } from 'react'

export interface NavbarProps {
  brand: ReactNode
  /** `groups` verilen öğe geniş ekranda panel açar, telefonda altındaki bağlantılarla listelenir */
  links: NavMenuItem[]
  /** Sağdaki tek ana eylem */
  action?: { label: string; href: string }
  /** Ana eylemin solunda sade bağlantı: "Giriş yap" */
  secondary?: { label: string; href: string }
  /** Gece sahnesiyle başlayan sayfada "dark" */
  theme?: 'dark' | 'light'
}

/** Üst çubuk. Telefonda bağlantılar tam ekran menüde açılır; arka sayfa kaymaz. */
export function Navbar({ brand, links, action, secondary, theme }: NavbarProps) {
  const t = useLabels()
  const [open, setOpen] = useState(false)
  return (
    <header data-theme={theme} className={cn('sticky top-0 z-40 border-b border-line/70 pt-(--avlu-safe-top)', theme ? 'bg-ground' : 'bg-ground/85 backdrop-blur-xl')}>
      <div className="mx-auto flex h-14 max-w-wide items-center gap-3 px-gutter">
        <a href="#top" className="mr-auto flex min-h-11 items-center rounded-sm text-lead font-semibold text-ink">{brand}</a>
        <NavMenu label={t.menu} items={links} className="hidden md:flex" />
        {secondary && <Button size="sm" variant="plain" className="max-sm:hidden" render={<a href={secondary.href} />}>{secondary.label}</Button>}
        {action && <Button size="sm" render={<a href={action.href} />}>{action.label}</Button>}
        <Button variant="plain" size="icon" aria-label={t.menu} aria-expanded={open} onClick={() => setOpen(true)} className="-mr-3 md:hidden">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M3 7h14M3 13h14" /></svg>
        </Button>
      </div>
      <Sheet open={open} onOpenChange={setOpen} side="full" title={brand} footer={secondary && <Button variant="outline" className="flex-1" render={<a href={secondary.href} />}>{secondary.label}</Button>}>
        <nav aria-label={t.menu} className="px-2 pt-4">
          <ul>
            {links.map((l) => (
              <li key={l.label} className="border-b border-line py-4">
                {l.groups ? (
                  <>
                    <p className="text-title-3 font-semibold">{l.label}</p>
                    <ul className="mt-1">
                      {l.groups.flatMap((g) => g.links).map((x) => <li key={x.label}><a href={x.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center text-lead text-ink-2">{x.label}</a></li>)}
                    </ul>
                  </>
                ) : <a href={l.href} onClick={() => setOpen(false)} className="block text-title-2 font-semibold">{l.label}</a>}
              </li>
            ))}
          </ul>
        </nav>
      </Sheet>
    </header>
  )
}
