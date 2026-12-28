import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/** Listenin üst satırı. Sıra bütün ekranlarda aynıdır: arama, süzgeçler, görünüm; ikincil eylemler sağda. */
export function Toolbar({ search, filters, view, actions, className }: {
  /** `<SearchField />` */
  search?: ReactNode
  /** `<ChipGroup hideLegend />`, `<Select />` */
  filters?: ReactNode
  /** `<Segmented />`: kart ya da liste */
  view?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3', className)}>
      {search}
      {filters}
      {(view || actions) && <div className="ml-auto flex flex-wrap items-center gap-2">{view}{actions}</div>}
    </div>
  )
}
