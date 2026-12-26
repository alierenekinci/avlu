'use client'
import { Button, cn, Sheet, useLabels } from 'avlu-kit'
import { useState, type ReactNode } from 'react'

export interface NavbarProps {
  brand: ReactNode
  links: { label: string; href: string }[]
  /** Sağdaki tek ana eylem */
  action?: { label: string; href: string }
  /** Gece sahnesiyle başlayan sayfada "dark" */
  theme?: 'dark' | 'light'
}

/** Üst çubuk. Telefonda bağlantılar tam ekran menüde açılır. */
export function Navbar({ brand, links, action, theme }: NavbarProps) {
  const t = useLabels()
  const [open, setOpen] = useState(false)
  return (
    <header data-theme={theme} className={cn('sticky top-0 z-40 border-b border-line/70', theme ? 'bg-ground' : 'bg-ground/85 backdrop-blur-xl')}>
      <div className="mx-auto flex h-14 max-w-wide items-center gap-6 px-gutter">
        <a href="#top" className="flex min-h-11 items-center rounded-sm text-lead font-semibold text-ink">{brand}</a>
        <nav aria-label={t.menu} className="ml-auto hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-sm text-small text-ink-2 transition-colors hover:text-ink">{l.label}</a>
          ))}
        </nav>
        {action && <Button size="sm" className="ml-auto md:ml-0" render={<a href={action.href} />}>{action.label}</Button>}
        <Button variant="plain" size="icon" aria-label={t.menu} aria-expanded={open} onClick={() => setOpen(true)} className="-mr-3 md:hidden">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M3 7h14M3 13h14" /></svg>
        </Button>
      </div>
      <Sheet open={open} onOpenChange={setOpen} side="full" title={brand}>
        <nav aria-label={t.menu} className="px-2 pt-4">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 text-title-2 font-semibold">{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </Sheet>
    </header>
  )
}
