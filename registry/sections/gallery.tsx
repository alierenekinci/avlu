'use client'
import { Button } from 'avlu-kit'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface GalleryProps {
  title: ReactNode
  /** Ekran okuyucu için kısa ad */
  label: string
  items: { visual: ReactNode; caption: ReactNode }[]
  previousLabel?: string
  nextLabel?: string
}

/** Yana kaydırılan görseller. Parmakla, tekerlekle, klavyeyle ve düğmelerle gezilir. */
export function Gallery({ title, label, items, previousLabel = 'Önceki', nextLabel = 'Sonraki' }: GalleryProps) {
  const track = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  useEffect(() => {
    const el = track.current
    if (!el) return
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])
  const move = (direction: 1 | -1) => {
    const el = track.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollBy({ left: direction * (el.firstElementChild?.clientWidth ?? 320), behavior: reduce ? 'auto' : 'smooth' })
  }
  const arrow = (d: string) => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
  return (
    <section className="overflow-hidden py-section">
      <div className="mx-auto flex max-w-page items-end justify-between gap-6 px-gutter min-[76rem]:px-0">
        <h2 className="max-w-[14em] text-title-1 font-semibold">{title}</h2>
        <div className="flex shrink-0 gap-2 max-md:hidden">
          <Button variant="soft" size="icon" aria-label={previousLabel} disabled={edge.start} onClick={() => move(-1)}>{arrow('m12 4-6 6 6 6')}</Button>
          <Button variant="soft" size="icon" aria-label={nextLabel} disabled={edge.end} onClick={() => move(1)}>{arrow('m8 4 6 6-6 6')}</Button>
        </div>
      </div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={label}
        className="mt-[clamp(2rem,4vw,3.5rem)] flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto scroll-px-[max(var(--spacing-gutter),calc((100vw-70rem)/2))] px-[max(var(--spacing-gutter),calc((100vw-70rem)/2))] focus-visible:-outline-offset-2"
      >
        {items.map((g, i) => (
          <li key={i} className="w-[min(82vw,34rem)] shrink-0 snap-start">
            <div className="aspect-4/5 overflow-hidden rounded-[1.75rem] bg-sunken sm:aspect-5/4">{g.visual}</div>
            <p className="mt-4 max-w-[30em] text-body text-ink-2">{g.caption}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
