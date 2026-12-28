'use client'
import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as Base } from '@base-ui/react/dialog'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels, useLocale } from '../lib/provider.tsx'
import { useStored } from '../lib/stored.ts'
import { fold } from '../lib/text.ts'
import { Button } from '../primitives/button.tsx'
import { Kbd } from '../primitives/kbd.tsx'
import { itemClass } from '../primitives/popup.ts'
import { Spinner } from '../primitives/progress.tsx'

export interface CommandItem {
  id: string
  label: string
  /** Sağda küçük not: "Müşteri" */
  hint?: string
  icon?: ReactNode
  /** Sonuçların başlığı: "Sayfalar", "Müşteriler" */
  group?: string
  /** Görünmeyen ama aranabilen sözcükler */
  keywords?: string
  onSelect: () => void
}

interface Group { value: string; items: CommandItem[] }

/** Her yere hızlı geçiş: Ctrl/⌘ + K. Türkçe harf duyarsız arar; arama boşken son açılanlar en üstte durur. */
export function CommandSearch({ items, placeholder, narrow, recentKey, loading, onQueryChange }: {
  items: CommandItem[]
  placeholder?: string
  narrow?: boolean
  /** Verilirse son açılan 5 kayıt bu adla hatırlanır */
  recentKey?: string
  /** Sunucudan sonuç bekleniyor: "Sonuç yok" yerine "Aranıyor" yazar */
  loading?: boolean
  /** Verilirse süzme sunucudadır: yazılanı al, `items` ile sonuçları ver */
  onQueryChange?: (query: string) => void
}) {
  const t = useLabels()
  const locale = useLocale()
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useStored<string[]>(`avlu:command:${recentKey ?? ''}`, [])
  const blank = query.trim() === ''
  const groups = useMemo<Group[]>(() => {
    const last = recentKey && blank ? recent.flatMap((id) => items.find((i) => i.id === id) ?? []) : []
    const rest = items.filter((i) => !last.includes(i))
    const names = [...new Set(rest.map((i) => i.group ?? ''))]
    return [...(last.length ? [{ value: t.recent, items: last }] : []), ...names.map((value) => ({ value, items: rest.filter((i) => (i.group ?? '') === value) }))]
  }, [items, recent, recentKey, blank, t])
  const change = (o: boolean) => { setOpen(o); if (!o) { setQuery(''); onQueryChange?.('') } }
  const pick = (item: CommandItem) => {
    change(false)
    if (recentKey) setRecent([item.id, ...recent.filter((id) => id !== item.id)].slice(0, 5))
    item.onSelect()
  }
  useEffect(() => {
    // Kenar çubuğundaki ve üst çubuktaki arama aynı anda sayfadadır: yalnız düğmesi görünen açılır.
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.defaultPrevented) return
      if (!trigger.current?.checkVisibility()) return
      e.preventDefault()
      setQuery('')
      setOpen((o) => !o)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const filter = (item: CommandItem, query: string) => {
    const text = fold(`${item.label} ${item.hint ?? ''} ${item.keywords ?? ''}`, locale)
    return fold(query, locale).split(/\s+/).every((w) => text.includes(w))
  }
  return (
    <Base.Root open={open} onOpenChange={(o) => change(o)}>
      {narrow ? (
        <Base.Trigger ref={trigger} render={<Button variant="plain" size="icon" className="text-ink-2" />} aria-label={t.search}>
          <Search aria-hidden />
        </Base.Trigger>
      ) : (
        <Base.Trigger ref={trigger} className="flex h-control w-full cursor-pointer items-center gap-2 rounded-field bg-sunken px-3 text-small text-ink-2 hover:text-ink">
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
          <Autocomplete.Root
            open
            inline
            items={groups}
            filter={onQueryChange ? null : filter}
            // Değer dışarıda tutulur: pencere kapanırken yeniden açılırsa eski arama kalmasın, seçilen kaydın adı da alana yazılmasın.
            value={query}
            onValueChange={(v, { reason }) => { if (reason !== 'item-press') { setQuery(v); onQueryChange?.(v) } }}
            itemToStringValue={(i: CommandItem) => i.label}
            autoHighlight="always"
            keepHighlight
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="size-5 shrink-0 text-ink-2" aria-hidden />
              <Autocomplete.Input aria-label={placeholder ?? t.search} placeholder={placeholder ?? t.search} className="h-14 min-w-0 flex-1 bg-transparent text-lead text-ink outline-none placeholder:text-ink-2" />
            </div>
            <Autocomplete.Empty>
              <div className="flex justify-center px-5 py-10 text-small text-ink-2">{loading ? <Spinner label={t.searching} /> : t.noResults}</div>
            </Autocomplete.Empty>
            <Autocomplete.List className="min-h-0 overflow-y-auto overscroll-contain p-2 data-empty:p-0">
              {(group: Group) => (
                <Autocomplete.Group key={group.value} items={group.items} className="not-first:mt-2">
                  {group.value && <Autocomplete.GroupLabel className="px-3 pt-2 pb-1 text-caption font-medium text-ink-2">{group.value}</Autocomplete.GroupLabel>}
                  <Autocomplete.Collection>
                    {(item: CommandItem) => (
                      <Autocomplete.Item key={item.id} value={item} onClick={() => pick(item)} className={cn(itemClass, 'min-h-11')}>
                        <span className="text-ink-2">{item.icon}</span>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.hint && <span className="text-caption text-ink-2">{item.hint}</span>}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
            <p aria-hidden className="border-t border-line px-5 py-2 text-caption text-ink-2 pointer-coarse:hidden">{t.commandKeys}</p>
          </Autocomplete.Root>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}
