'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { ChevronRight } from 'lucide-react'
import { cn } from '../lib/cn.ts'

export interface TextLinkProps extends useRender.ComponentProps<'a'> {
  /** `inline`: paragraf içinde altı çizili. `standalone`: tek başına duran bağlantı. */
  variant?: 'inline' | 'standalone'
}

export function TextLink({ render, variant = 'inline', className, children, ...props }: TextLinkProps) {
  return useRender({
    render,
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        className: cn(
          'rounded-sm text-accent hover:text-accent-hover',
          variant === 'inline' && 'underline decoration-1 underline-offset-[0.2em]',
          variant === 'standalone' && 'inline-flex min-h-11 items-center gap-0.5 font-medium hover:underline hover:underline-offset-4',
          className,
        ),
        children: variant === 'standalone' ? (
          <>
            {children}
            <ChevronRight className="size-[1em] shrink-0" aria-hidden />
          </>
        ) : children,
      },
      props,
    ),
  })
}
