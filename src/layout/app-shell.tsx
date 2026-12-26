'use client'
import { Menu as MenuIcon, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useDensity, useLabels } from '../lib/provider.tsx'
import { Button } from '../primitives/button.tsx'
import { Tooltip } from '../primitives/popover.tsx'
import { Sheet } from './sheet.tsx'
import { Sidebar, type NavGroup } from './sidebar.tsx'

const KEY = 'avlu:sidebar'

/**
 * Uygulama iskeleti: daralan kenar çubuğu, içerik ve isteğe bağlı yan panel.
 * 1024 px altında kenar çubuğu yerine üst çubuk ve menü düğmesi gelir. Ekranı sıkı yoğunluğa alır.
 */
export function AppShell({ brand, brandMark, nav, navLabel, search, footer, panel, children }: {
  brand: ReactNode
  /** Daraltılmış çubukta görünen küçük işaret */
  brandMark: ReactNode
  nav: NavGroup[]
  navLabel: string
  /** Genellikle `<CommandSearch />`. `narrow` daraltılmış çubukta true olur. */
  search?: (narrow: boolean) => ReactNode
  footer?: (narrow: boolean) => ReactNode
  panel?: ReactNode
  children: ReactNode
}) {
  const t = useLabels()
  useDensity('compact')
  const [narrow, setNarrow] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    try { setNarrow(localStorage.getItem(KEY) === 'narrow') } catch { /* depolama kapalı olabilir */ }
  }, [])
  const toggle = () => {
    setNarrow(!narrow)
    try { localStorage.setItem(KEY, narrow ? 'wide' : 'narrow') } catch { /* depolama kapalı olabilir */ }
  }
  const toggleLabel = narrow ? t.expandSidebar : t.collapseSidebar
  return (
    <div data-density="compact" className="min-h-dvh lg:flex">
      <a href="#icerik" className="sr-only rounded-field bg-ink px-4 py-2 text-small text-ground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60">
        {t.skipToContent}
      </a>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-ground px-3 lg:hidden">
        <Button variant="plain" size="icon" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><MenuIcon aria-hidden /></Button>
        <div className="min-w-0 flex-1 truncate text-body font-semibold">{brand}</div>
        {search?.(true)}
      </header>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen} side="left" title={brand}>
        <Sidebar groups={nav} label={navLabel} onNavigate={() => setMenuOpen(false)} />
        {footer && <div className="mt-6 border-t border-line pt-4">{footer(false)}</div>}
      </Sheet>

      <aside
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-250 ease-avlu motion-reduce:transition-none lg:flex',
          narrow ? 'w-17' : 'w-62',
        )}
      >
        <div className={cn('flex min-h-14 items-center gap-2 px-3', narrow ? 'justify-center' : 'justify-between pl-5')}>
          {narrow ? brandMark : <div className="min-w-0 truncate text-body font-semibold">{brand}</div>}
          {!narrow && (
            <Tooltip content={toggleLabel} side="right">
              <Button variant="plain" size="icon-sm" className="text-ink-2" aria-label={toggleLabel} aria-expanded onClick={toggle}><PanelLeftClose aria-hidden /></Button>
            </Tooltip>
          )}
        </div>
        {search && <div className="px-3 pb-3">{search(narrow)}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          <Sidebar groups={nav} label={navLabel} narrow={narrow} />
        </div>
        <div className="space-y-1 px-3 pb-3">
          {narrow && (
            <Tooltip content={toggleLabel} side="right">
              <Button variant="plain" size="icon" className="w-full text-ink-2" aria-label={toggleLabel} aria-expanded={false} onClick={toggle}><PanelLeftOpen aria-hidden /></Button>
            </Tooltip>
          )}
          {footer?.(narrow)}
        </div>
      </aside>

      <main id="icerik" tabIndex={-1} className="min-w-0 flex-1 px-4 py-5 outline-none sm:px-6 lg:px-8 lg:py-6">
        <div className="mx-auto max-w-wide">{children}</div>
      </main>
      {panel}
    </div>
  )
}
