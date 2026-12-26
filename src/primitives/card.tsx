import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/**
 * İçeriği gruplayan yüzey. Gölgesi yok: gölge yalnız sayfanın üstünde yüzen parçalara (menü, pencere) aittir.
 * Kart içine kart koyma.
 */
export function Card({ tone = 'surface', className, ...props }: ComponentProps<'div'> & { tone?: 'surface' | 'sunken' | 'accent' }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-panel p-panel',
        tone === 'surface' && 'border border-line bg-surface',
        tone === 'sunken' && 'bg-sunken',
        tone === 'accent' && 'bg-accent text-accent-ink',
        className,
      )}
      {...props}
    />
  )
}

/** Başlıklı panel: uygulama ekranlarında tablo, grafik ve formların çerçevesi. */
export function Panel({ title, actions, note, flush, className, children }: {
  title: ReactNode
  actions?: ReactNode
  /** Altta "bu ne gösteriyor" açıklaması */
  note?: ReactNode
  /** İç boşluksuz (tablo kenara dayansın) */
  flush?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('min-w-0 overflow-hidden rounded-panel border border-line bg-surface', className)}>
      <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-panel py-2">
        <h2 className="text-body font-semibold">{title}</h2>
        {actions}
      </div>
      <div className={flush ? '' : 'px-panel pb-panel'}>{children}</div>
      {note && <p className="border-t border-line px-panel py-2.5 text-caption text-ink-2">{note}</p>}
    </section>
  )
}
