'use client'
import { Switch as Base } from '@base-ui/react/switch'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/** Anında etki eden ayar için. Kaydet düğmesi bekleyen formda Checkbox kullan. */
export function Switch({ children, description, className, ...props }: Omit<ComponentProps<typeof Base.Root>, 'className' | 'children'> & {
  children: ReactNode
  description?: ReactNode
  className?: string
}) {
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-6 text-body has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50', className)}>
      <span className="min-w-0">
        {children}
        {description && <span className="block text-small text-ink-2">{description}</span>}
      </span>
      <Base.Root className="flex h-7 w-12 shrink-0 rounded-full bg-line-strong p-0.5 transition-colors duration-200 data-checked:bg-accent" {...props}>
        <Base.Thumb className="size-6 rounded-full bg-surface shadow-sm transition-transform duration-200 ease-avlu data-checked:translate-x-5" />
      </Base.Root>
    </label>
  )
}
