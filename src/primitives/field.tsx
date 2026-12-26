'use client'
import { Field as Base } from '@base-ui/react/field'
import { Input as BaseInput } from '@base-ui/react/input'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

/** Yazı boyutu dokunmatikte 16 px: iOS alanı büyütüp sayfayı kaydırmaz. */
export const controlClass = cn(
  'w-full rounded-field border border-line-strong bg-surface px-3.5 text-body text-ink pointer-coarse:text-[1rem]',
  'placeholder:text-ink-2 hover:border-ink-2',
  'focus-visible:border-accent focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent',
  'disabled:cursor-not-allowed disabled:bg-sunken disabled:text-ink-2 data-invalid:border-danger aria-invalid:border-danger',
)

/** Etiket + kontrol + açıklama + hata. Kimlik bağlarını (aria) kendisi kurar. */
export function Field({ label, description, error, required, className, children, ...props }: Omit<ComponentProps<typeof Base.Root>, 'children' | 'className'> & {
  label: ReactNode
  description?: ReactNode
  /** Verilince alan hatalı sayılır. Ne olduğunu ve nasıl düzeltileceğini yaz. */
  error?: ReactNode
  required?: boolean
  className?: string
  children: ReactNode
}) {
  const t = useLabels()
  return (
    <Base.Root invalid={error ? true : undefined} className={cn('flex min-w-0 flex-col gap-1.5', className)} {...props}>
      <Base.Label className="text-small font-medium text-ink">
        {label}
        {required && <span className="font-normal text-ink-2"> ({t.required})</span>}
      </Base.Label>
      {children}
      {description && <Base.Description className="text-caption text-ink-2">{description}</Base.Description>}
      <Base.Error match={error ? true : undefined} className="text-caption font-medium text-danger">{error || undefined}</Base.Error>
    </Base.Root>
  )
}

export function Input({ className, ...props }: Omit<ComponentProps<typeof BaseInput>, 'className'> & { className?: string }) {
  return <BaseInput className={cn(controlClass, 'h-control', className)} {...props} />
}

export function Textarea({ className, rows = 4, ...props }: ComponentProps<'textarea'>) {
  return <Base.Control render={<textarea rows={rows} {...props} />} className={cn(controlClass, 'resize-y py-2.5', className)} />
}
