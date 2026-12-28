'use client'
import { Checkbox as Base } from '@base-ui/react/checkbox'
import { Check, Minus } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/** Yalnız kutu: liste ve tabloda satır seçimi. Adını `aria-label` ile ver. */
export function CheckMark({ className, ...props }: Omit<ComponentProps<typeof Base.Root>, 'className' | 'children'> & { className?: string }) {
  return (
    <Base.Root
      className={cn('avlu-hit grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border border-line-strong bg-surface transition-colors data-checked:border-accent data-checked:bg-accent data-disabled:cursor-not-allowed data-indeterminate:border-accent data-indeterminate:bg-accent', className)}
      {...props}
    >
      <Base.Indicator className="text-accent-ink [--avlu-icon-stroke:2px]">
        {props.indeterminate ? <Minus className="size-3.5" aria-hidden /> : <Check className="size-3.5" aria-hidden />}
      </Base.Indicator>
    </Base.Root>
  )
}

/** Etiketin tamamı tıklanır; dokunma alanı satır yüksekliğidir. */
export function Checkbox({ children, description, className, ...props }: Omit<ComponentProps<typeof Base.Root>, 'className' | 'children'> & {
  children: ReactNode
  description?: ReactNode
  className?: string
}) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 py-1.5 text-body pointer-coarse:min-h-11 pointer-coarse:py-2.5 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50', className)}>
      <CheckMark className="mt-[0.2em]" {...props} />
      <span className="min-w-0">
        {children}
        {description && <span className="block text-small text-ink-2">{description}</span>}
      </span>
    </label>
  )
}
