'use client'
import { Field as Base } from '@base-ui/react/field'
import { Input as BaseInput } from '@base-ui/react/input'
import { useCallback, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react'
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

/** Yazıldıkça büyüyen alan. Tarayıcı kendisi büyütüyorsa (field-sizing) hiçbir şey yapmaz. */
export function useAutoSize(enabled: boolean, value: unknown) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const resize = useCallback(() => {
    const el = ref.current
    if (!enabled || !el || CSS.supports('field-sizing', 'content')) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
  }, [enabled])
  useLayoutEffect(resize, [resize, value])
  return { ref, resize }
}

/** `autoSize`: `rows` satırla başlar, yazıldıkça büyür, ekranın %40'ında durup içinde kayar. */
export function Textarea({ className, rows = 4, autoSize = false, onInput, style, ...props }: ComponentProps<'textarea'> & { autoSize?: boolean }) {
  const { ref, resize } = useAutoSize(autoSize, props.value)
  return (
    <Base.Control
      render={<textarea ref={ref} rows={rows} onInput={(e) => { resize(); onInput?.(e) }} style={autoSize ? { minHeight: `calc(${rows}lh + 1.375rem)`, ...style } : style} {...props} />}
      className={cn(controlClass, 'py-2.5', autoSize ? 'field-sizing-content max-h-[40svh] resize-none' : 'resize-y', className)}
    />
  )
}
