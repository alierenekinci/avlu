'use client'
import { Select as Base } from '@base-ui/react/select'
import { Check, ChevronsUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { controlClass } from './field.tsx'
import { itemClass, popupClass } from './popup.ts'

export interface SelectOption<V extends string = string> {
  value: V
  label: ReactNode
  disabled?: boolean
}

export function Select<V extends string = string>({ options, value, defaultValue, onValueChange, placeholder, name, disabled, required, className, 'aria-label': ariaLabel }: {
  options: SelectOption<V>[]
  value?: V | null
  defaultValue?: V
  onValueChange?: (value: NoInfer<V>) => void
  placeholder?: ReactNode
  name?: string
  disabled?: boolean
  required?: boolean
  className?: string
  /** `Field` dışında kullanılıyorsa zorunlu. */
  'aria-label'?: string
}) {
  const t = useLabels()
  return (
    <Base.Root<V>
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => { if (v !== null) onValueChange?.(v) }}
      name={name}
      disabled={disabled}
      required={required}
    >
      <Base.Trigger aria-label={ariaLabel} className={cn(controlClass, 'flex h-control cursor-pointer items-center justify-between gap-2 text-left', className)}>
        <Base.Value placeholder={placeholder ?? t.select} className="truncate data-placeholder:text-ink-2" />
        <Base.Icon><ChevronsUpDown className="size-4 text-ink-2" aria-hidden /></Base.Icon>
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <Base.Popup data-avlu="" className={cn(popupClass, 'max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto')}>
            <Base.List>
              {options.map((o) => (
                <Base.Item key={o.value} value={o.value} disabled={o.disabled} className={cn(itemClass, 'pr-9')}>
                  <Base.ItemText>{o.label}</Base.ItemText>
                  <Base.ItemIndicator className="absolute right-3"><Check className="size-4 text-accent" aria-hidden /></Base.ItemIndicator>
                </Base.Item>
              ))}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
