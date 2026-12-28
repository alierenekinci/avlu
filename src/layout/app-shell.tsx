'use client'
import { Menu as MenuIcon, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useDensity, useLabels } from '../lib/provider.tsx'
import { useShortcut } from '../lib/shortcut.ts'
import { useStored } from '../lib/stored.ts'
import { useMedia } from '../lib/use-media.ts'
import { Button } from '../primitives/button.tsx'
import { Tooltip } from '../primitives/popover.tsx'
import { Sheet } from './sheet.tsx'
import { ShellContext } from './shell-context.ts'
import { Sidebar, type NavGroup } from './sidebar.tsx'

/**
 * Uygulama iskeleti. Üç kademe: 700 px altında ve yatay telefonda üst çubuk + çekmece; 700-1023 px simge şeridi;
 * 1024 px ve üstünde tam menü (Ctrl/⌘ + B ile daralır, tercih hatırlanır). `SidePanel` açılınca menü şeride iner,
 * kapanınca geri döner; kullanıcının tercihi değişmez. Ekranı sıkı yoğunluğa alır.
 */
export function AppShell({ brand, brandMark, nav, navLabel, search, topbar, footer, panel, pageKey, children }: {
  brand: ReactNode
  /** Daraltılmış çubukta görünen küçük işaret */
  brandMark: ReactNode
  nav: NavGroup[]
  navLabel: string
  /** Genellikle `<CommandSearch />`. `narrow` daraltılmış çubukta true olur. */
  search?: (narrow: boolean) => ReactNode
  /** Her ekranda duran küçük düğmeler: `<Notifications />`, `<ThemeButton />`. Telefonda üst çubuğa girer */
  topbar?: ReactNode
  /** Genellikle `<AccountMenu />` */
  footer?: (narrow: boolean) => ReactNode
  panel?: ReactNode
  /** Sayfanın adresi. Değişince içerik başa döner ve belirir. Yönlendirici kaydırmayı kendisi yönetiyorsa verme */
  pageKey?: string
  children: ReactNode
}) {
  const t = useLabels()
  useDensity('compact')
  const [preference, setPreference] = useStored<string>('avlu:sidebar', 'wide')
  const [menuOpen, setMenuOpen] = useState(false)
  const [panelOpen, setPanel] = useState(false)
  const large = useMedia('(min-width: 64rem)')
  const roomy = useMedia('(min-width: 96rem)')
  const narrow = !large || preference === 'narrow' || (panelOpen && !roomy)
  // Tablette tam menü içeriği sıkıştırmaz, üstünde açılır.
  const toggle = () => { if (large) setPreference(narrow ? 'wide' : 'narrow'); else setMenuOpen(true) }
  const forced = large && panelOpen && !roomy && preference !== 'narrow'
  useShortcut('mod+b', toggle, { disabled: forced })
  const toggleLabel = narrow ? t.expandSidebar : t.collapseSidebar
  const [firstPage] = useState(pageKey)
  const shown = useRef(pageKey)
  useEffect(() => {
    if (shown.current === pageKey) return
    shown.current = pageKey
    window.scrollTo(0, 0)
  }, [pageKey])
  const shell = useMemo(() => ({ setPanel }), [])
  return (
    <ShellContext value={shell}>
      <div data-density="compact" className="min-h-dvh overflow-x-clip rail:flex">
        <a href="#icerik" className="sr-only rounded-field bg-ink px-4 py-2 text-small text-ground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60">
          {t.skipToContent}
        </a>

        <header className="sticky top-0 z-20 flex h-[calc(3.5rem+var(--avlu-safe-top))] items-center gap-1 border-b border-line bg-ground pt-(--avlu-safe-top) pr-[max(0.75rem,var(--avlu-safe-right))] pl-[max(0.75rem,var(--avlu-safe-left))] rail:hidden print:hidden">
          <Button variant="plain" size="icon" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><MenuIcon aria-hidden /></Button>
          <div className="ml-1 min-w-0 flex-1 truncate text-body font-semibold">{brand}</div>
          {search?.(true)}
          {topbar}
        </header>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen} side="left" title={brand}>
          <Sidebar groups={nav} label={navLabel} onNavigate={() => setMenuOpen(false)} />
          {footer && <div className="mt-6 border-t border-line pt-4">{footer(false)}</div>}
        </Sheet>

        <aside
          className={cn(
            'sticky top-0 hidden h-dvh w-17 shrink-0 flex-col overflow-x-clip border-r border-line bg-surface transition-[width] duration-move ease-avlu rail:flex print:hidden',
            !narrow && 'lg:w-62',
          )}
        >
          <div className={cn('flex min-h-14 items-center gap-2 px-3', narrow ? 'justify-center' : 'justify-between pl-5')}>
            {narrow ? brandMark : <div className="min-w-0 truncate text-body font-semibold">{brand}</div>}
            {!narrow && (
              <Tooltip content={toggleLabel} side="right">
                <Button variant="plain" size="icon-sm" className="text-ink-2" aria-label={toggleLabel} aria-expanded aria-keyshortcuts="Control+B Meta+B" onClick={toggle}><PanelLeftClose aria-hidden /></Button>
              </Tooltip>
            )}
          </div>
          {search && <div className="px-3 pb-3">{search(narrow)}</div>}
          <div className="avlu-fade-y min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
            <Sidebar groups={nav} label={navLabel} narrow={narrow} />
          </div>
          <div className="space-y-1 px-3 pb-[max(0.75rem,var(--avlu-safe-bottom))]">
            {narrow && !forced && (
              <Tooltip content={toggleLabel} side="right" delay={0}>
                <Button variant="plain" size="icon" className="w-full text-ink-2" aria-label={toggleLabel} aria-expanded={false} onClick={toggle}><PanelLeftOpen aria-hidden /></Button>
              </Tooltip>
            )}
            {footer?.(narrow)}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {topbar && <div className="sticky top-0 z-20 hidden h-13 shrink-0 items-center justify-end gap-1 border-b border-line bg-ground px-6 rail:flex lg:px-8 print:hidden">{topbar}</div>}
          <main id="icerik" tabIndex={-1} className="min-w-0 flex-1 px-[max(1rem,var(--avlu-safe-left))] py-5 outline-none sm:px-[max(1.5rem,var(--avlu-safe-left))] lg:px-8 lg:py-6 print:p-0">
            <div key={pageKey} className={cn('mx-auto max-w-wide', pageKey !== firstPage && 'avlu-page')}>{children}</div>
          </main>
        </div>
        {panel}
      </div>
    </ShellContext>
  )
}
