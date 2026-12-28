'use client'
import { SlidersHorizontal } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from '../primitives/button.tsx'

/**
 * Listenin üst satırı. Sıra bütün ekranlarda aynıdır: arama, süzgeçler, görünüm; ikincil eylemler sağda.
 * Dar yerde süzgeçler tek düğmenin arkasına geçer ki liste ilk ekranda görünsün; bunun için `filterCount` ver.
 */
export function Toolbar({ search, filters, filterCount, view, actions, className }: {
  /** `<SearchField />` */
  search?: ReactNode
  /** `<ChipGroup hideLegend />`, `<Select />` */
  filters?: ReactNode
  /** Seçili süzgeç sayısı (0 olabilir). Verilmezse süzgeçler dar yerde de açık durur */
  filterCount?: number
  /** `<Segmented />`: kart ya da liste */
  view?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const id = useId()
  const [open, setOpen] = useState(false)
  const folds = filters != null && filterCount !== undefined
  return (
    <div data-avlu-part="toolbar" className={cn('@container w-full min-w-0 print:hidden', className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3">
        {search}
        {folds && (
          <Button variant="outline" size="sm" className="@2xl:hidden" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            <SlidersHorizontal aria-hidden />{t.filters}
            {filterCount > 0 && <span className="rounded-full bg-accent-soft px-1.5 text-caption text-accent tabular-nums">{filterCount}</span>}
          </Button>
        )}
        {filters != null && <div id={id} className={cn('flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3', folds && '@max-2xl:order-last @max-2xl:w-full', folds && !open && '@max-2xl:hidden')}>{filters}</div>}
        {(view || actions) && <div className="ml-auto flex flex-wrap items-center gap-2">{view}{actions}</div>}
      </div>
    </div>
  )
}
