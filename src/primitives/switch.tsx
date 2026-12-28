'use client'
import { Switch as Base } from '@base-ui/react/switch'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/** Anında etki eden ayar için. Kaydet düğmesi bekleyen formda Checkbox kullan. Etiketi `SettingRow` veriyorsa içini boş bırak. */
export function Switch({ children, description, className, ...props }: Omit<ComponentProps<typeof Base.Root>, 'className' | 'children'> & {
  children?: ReactNode
  description?: ReactNode
  className?: string
}) {
  const control = (
    <Base.Root className={cn('flex h-7 w-12 shrink-0 cursor-pointer rounded-full bg-line-strong p-0.5 transition-colors duration-move data-checked:bg-accent data-disabled:cursor-not-allowed', !children && 'avlu-hit data-disabled:opacity-50', !children && className)} {...props}>
      <Base.Thumb className="size-6 rounded-full bg-surface shadow-sm transition-transform duration-move ease-avlu data-checked:translate-x-5" />
    </Base.Root>
  )
  if (!children) return control
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-6 text-body has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50', className)}>
      <span className="min-w-0">
        {children}
        {description && <span className="block text-small text-ink-2">{description}</span>}
      </span>
      {control}
    </label>
  )
}
