'use client'
import { Combobox as Base } from '@base-ui/react/combobox'
import { ChevronsUpDown } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels, useLocale } from '../lib/provider.tsx'
import { fold } from '../lib/text.ts'
import { controlClass } from './field.tsx'
import { itemClass, popupClass } from './popup.ts'

export interface ComboboxOption {
  value: string
  label: string
  hint?: string
}

export interface ComboboxGroup {
  label: string
  items: ComboboxOption[]
}

/**
 * Uzun listeden arayarak ekleme. Seçilen `onSelect` ile verilir ve alan boşalır; seçilenleri sen listelersin.
 * Türkçe harf duyarsız arar. Kısa listede `Select` kullan.
 */
export function Combobox({ label, hideLabel, groups, onSelect, placeholder, className }: {
  label: string
  hideLabel?: boolean
  groups: ComboboxGroup[]
  onSelect: (value: string) => void
  placeholder?: string
  className?: string
}) {
  const t = useLabels()
  const locale = useLocale()
  const id = useId()
  const [query, setQuery] = useState('')
  const filter = (item: ComboboxOption, q: string) => {
    const text = fold(`${item.label} ${item.hint ?? ''}`, locale)
    return fold(q, locale).split(/\s+/).every((w) => text.includes(w))
  }
  return (
    <Base.Root<ComboboxOption>
      items={groups}
      value={null}
      onValueChange={(v) => { if (v) { onSelect(v.value); setQuery('') } }}
      inputValue={query}
      onInputValueChange={(q, details) => { if (details.reason !== 'item-press') setQuery(q) }}
      filter={filter}
      itemToStringLabel={(i) => i.label}
      autoHighlight
    >
      <div className={cn('min-w-0', className)}>
        <label htmlFor={id} className={cn(hideLabel ? 'sr-only' : 'mb-1.5 block text-small font-semibold')}>{label}</label>
        <Base.InputGroup className="relative">
          <Base.Input id={id} placeholder={placeholder} className={cn(controlClass, 'h-control pr-11')} />
          <Base.Trigger aria-label={t.openList} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-field text-ink-2 hover:text-ink">
            <ChevronsUpDown className="size-4" aria-hidden />
          </Base.Trigger>
        </Base.InputGroup>
      </div>
      <Base.Portal>
        <Base.Positioner sideOffset={6} collisionPadding={12} className="z-50 outline-none">
          <Base.Popup data-avlu="" className={cn(popupClass, 'flex max-h-[min(24rem,var(--available-height))] w-(--anchor-width) flex-col p-0')}>
            <Base.Empty><div className="px-4 py-6 text-center text-small text-ink-2">{t.noResults}</div></Base.Empty>
            <Base.List className="min-h-0 overflow-y-auto overscroll-contain p-1.5 data-empty:p-0">
              {(group: ComboboxGroup) => (
                <Base.Group key={group.label} items={group.items} className="pb-1.5">
                  <Base.GroupLabel className="px-3 pt-2 pb-1 text-caption font-medium text-ink-2">{group.label}</Base.GroupLabel>
                  <Base.Collection>
                    {(item: ComboboxOption) => (
                      <Base.Item key={item.value} value={item} className={itemClass}>
                        <span className="min-w-0 flex-1">{item.label}</span>
                        {item.hint && <span className="shrink-0 text-caption text-ink-2">{item.hint}</span>}
                      </Base.Item>
                    )}
                  </Base.Collection>
                </Base.Group>
              )}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
