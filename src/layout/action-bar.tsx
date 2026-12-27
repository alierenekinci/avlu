import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'

/** Ekranın altına yapışan özet ve eylem: seçilenlerin toplamı, "Listeyi aç". Yalnız seçim varken göster. */
export function ActionBar({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-theme="dark" className={cn('sticky bottom-0 z-20 border-t border-line bg-surface px-gutter pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]', className)} {...props}>
      <div className="mx-auto flex max-w-wide items-center justify-between gap-4">{children}</div>
    </div>
  )
}
