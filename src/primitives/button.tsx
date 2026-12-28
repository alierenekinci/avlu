'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../lib/cn.ts'
import { buttonVariants } from './button-variants.ts'

export interface ButtonProps extends useRender.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** İşlem sürerken: düğme genişliğini korur, tekrar basılamaz. Gösterge 300 ms'den kısa işte hiç görünmez. */
  loading?: boolean
}

/** Bağlantı gerekiyorsa: `<Button render={<a href="/fiyat" />}>Fiyatlar</Button>` (Next.js'te `<Link />`). */
export function Button({ render, variant, size, loading, className, disabled, children, ...props }: ButtonProps) {
  return useRender({
    render,
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        ...(render ? {} : { type: 'button', disabled: disabled || loading }),
        'aria-busy': loading || undefined,
        className: cn(buttonVariants({ variant, size }), loading && 'relative', className),
        children: loading ? (
          <>
            <span className="avlu-busy-label inline-flex items-center gap-2">{children}</span>
            <span className="avlu-late absolute inset-0 grid place-items-center" aria-hidden>
              <LoaderCircle className="animate-spin motion-reduce:animate-none" />
            </span>
          </>
        ) : children,
      },
      props,
    ),
  })
}
