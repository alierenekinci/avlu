'use client'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as Base } from '@base-ui/react/dialog'
import { Search } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels, useLocale } from '../lib/provider.tsx'
import { fold } from '../lib/text.ts'
import { Button } from '../primitives/button.tsx'
import { Kbd } from '../primitives/kbd.tsx'
import { itemClass } from '../primitives/popup.ts'

export interface CommandItem {
  id: string
  label: string
  /** Sağda küçük not: "Müşteri" */
  hint?: string
  icon?: ReactNode
  /** Görünmeyen ama aranabilen sözcükler */
  keywords?: string
  onSelect: () => void
}

/** Her yere hızlı geçiş: Ctrl/⌘ + K. Türkçe harf duyarsız arar. */
export function CommandSearch({ items, placeholder, narrow }: { items: CommandItem[]; placeholder?: string; narrow?: boolean }) {
  const t = useLabels()
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    // Kenar çubuğu ve üst çubuk aynı anda sayfada olabilir: yalnız görünen açılır.
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.defaultPrevented) return
      if (!document.querySelector<HTMLElement>(`[data-command-trigger="${narrow ? 'narrow' : 'wide'}"]`)?.offsetParent) return
      e.preventDefault()
      setOpen((o) => !o)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [narrow])
  const filter = (item: CommandItem, query: string) => {
    const text = fold(`${item.label} ${item.hint ?? ''} ${item.keywords ?? ''}`, locale)
    return fold(query, locale).split(/\s+/).every((w) => text.includes(w))
  }
  return (
    <Base.Root open={open} onOpenChange={(o) => setOpen(o)}>
      {narrow ? (
        <Base.Trigger data-command-trigger="narrow" render={<Button variant="plain" size="icon" className="text-ink-2" />} aria-label={t.search}>
          <Search aria-hidden />
        </Base.Trigger>
      ) : (
        <Base.Trigger data-command-trigger="wide" className="flex h-control w-full cursor-pointer items-center gap-2 rounded-field bg-sunken px-3 text-small text-ink-2 hover:text-ink">
          <Search className="size-4" aria-hidden />
          <span className="flex-1 text-left">{t.search}</span>
          <Kbd keys="mod+k" />
        </Base.Trigger>
      )}
      <Base.Portal>
        <Base.Backdrop data-avlu="" className="fixed inset-0 z-50 bg-scrim transition-opacity duration-base data-ending-style:duration-fast data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Base.Popup
          data-avlu=""
          aria-label={t.search}
          className="fixed inset-x-3 top-3 z-50 mx-auto flex max-h-[min(32rem,calc(100dvh-1.5rem))] max-w-xl flex-col overflow-hidden rounded-dialog bg-surface text-ink shadow-float outline-none transition-[scale,opacity] duration-base ease-avlu data-ending-style:duration-fast data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0 sm:top-[14svh]"
        >
          <Autocomplete.Root<CommandItem>
            open
            inline
            items={items}
            filter={filter}
            itemToStringValue={(i) => i.label}
            autoHighlight="always"
            keepHighlight
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 shrink-0 text-ink-2" aria-hidden />
              <Autocomplete.Input aria-label={placeholder ?? t.search} placeholder={placeholder ?? t.search} className="h-14 min-w-0 flex-1 bg-transparent text-lead text-ink outline-none placeholder:text-ink-2" />
            </div>
            <Autocomplete.Empty>
              <div className="px-5 py-10 text-center text-small text-ink-2">{t.noResults}</div>
            </Autocomplete.Empty>
            <Autocomplete.List className="min-h-0 overflow-y-auto overscroll-contain p-2 data-empty:p-0">
              {(item: CommandItem) => (
                <Autocomplete.Item key={item.id} value={item} onClick={() => { setOpen(false); item.onSelect() }} className={cn(itemClass, 'min-h-11')}>
                  <span className="text-ink-2">{item.icon}</span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="text-caption text-ink-2">{item.hint}</span>}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Root>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}
