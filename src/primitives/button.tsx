'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../lib/cn.ts'

export const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-button font-medium whitespace-nowrap select-none',
    'transition-[background-color,border-color,color,scale] duration-base active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45',
    '[&_svg]:size-[1.15em] [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        solid: 'bg-accent text-accent-ink hover:bg-accent-hover',
        ink: 'bg-ink text-ground hover:bg-ink/85',
        soft: 'bg-sunken text-ink hover:bg-line',
        outline: 'border border-line-strong text-ink hover:bg-sunken',
        plain: 'text-ink hover:bg-sunken',
        danger: 'bg-danger text-ground hover:bg-danger/88',
      },
      size: {
        md: 'h-control px-control-x text-body',
        sm: 'h-control-sm px-[calc(var(--avlu-control-x)*0.8)] text-small',
        icon: 'size-control p-0 text-body',
        'icon-sm': 'size-control-sm p-0 text-small',
      },
    },
    defaultVariants: { variant: 'solid', size: 'md' },
  },
)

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
