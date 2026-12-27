import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'

/** Kısa öneri şeridi: telefonda yana kayar, yer olunca ızgaraya döner. Çocukları `<li>` olmalı. */
export function Rail({ className, ...props }: ComponentProps<'ul'> & { 'aria-label': string }) {
  return (
    <div className="@container min-w-0">
      <ul
        className={cn(
          'flex snap-x [scrollbar-width:none] gap-3 overflow-x-auto p-0.5 *:w-[82%] *:max-w-80 *:shrink-0 *:snap-start',
          '@2xl:grid @2xl:grid-cols-2 @2xl:overflow-visible @2xl:*:w-auto @2xl:*:max-w-none @5xl:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]',
          className,
        )}
        {...props}
      />
    </div>
  )
}
