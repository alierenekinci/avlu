'use client'
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { useDock } from '../lib/dock.ts'

/** Ekranın altına yapışan özet ve eylem: seçilenlerin toplamı, "Listeyi aç". Yalnız seçim varken göster. Bildirimler üstünde durur. */
export function ActionBar({ className, children, ...props }: ComponentProps<'div'>) {
  const dock = useDock<HTMLDivElement>()
  return (
    <div ref={dock} data-theme="dark" className={cn('sticky bottom-0 z-20 print:hidden border-t border-line bg-surface px-gutter pt-2.5 pb-[max(0.625rem,var(--avlu-safe-bottom))]', className)} {...props}>
      <div className="mx-auto flex max-w-wide items-center justify-between gap-4">{children}</div>
    </div>
  )
}
