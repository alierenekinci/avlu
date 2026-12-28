'use client'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { TextLink } from './text-link.tsx'

export interface Crumb {
  label: string
  href?: string
  /** Next.js: `render={<Link href="/siparisler" />}` */
  render?: ReactElement
}

/** Alt sayfanın yeri. Son öğe bulunulan sayfadır. Telefonda yalnız bir üst sayfaya dönüş kalır. */
export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const t = useLabels()
  return (
    <nav aria-label={t.breadcrumb} className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 text-small text-ink-2">
        {items.map((c, i) => {
          const last = i === items.length - 1
          const parent = i === items.length - 2
          return (
            <li key={i} className={cn('flex min-w-0 items-center gap-1.5', !parent && 'max-sm:hidden')}>
              {i > 0 && <ChevronRight className="size-3.5 shrink-0 max-sm:hidden" aria-hidden />}
              {parent && <ChevronLeft className="size-4 shrink-0 sm:hidden" aria-hidden />}
              {last ? (
                <span aria-current="page" className="truncate text-ink">{c.label}</span>
              ) : (
                <TextLink href={c.href} render={c.render} className="inline-flex items-center truncate text-ink-2 no-underline hover:text-ink hover:underline pointer-coarse:min-h-11">{c.label}</TextLink>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
