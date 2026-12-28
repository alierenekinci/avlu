'use client'
import { cn, useScrollProgress } from 'avlu-kit'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export interface StickyScrollProps {
  steps: { title: ReactNode; text: ReactNode }[]
  /** Geçerli adıma göre değişen görsel. Sürekli değişim için `--progress` (0-1) CSS değişkenini kullanabilir. */
  visual: (step: number) => ReactNode
  theme?: 'dark' | 'light'
  className?: string
}

/**
 * Kaydırma anlatımı: görsel yerinde durur, metin akar. Kaydırma hızına dokunmaz ve bütün metin sayfada okunur.
 * Telefonda görsel üstte, geniş ekranda sağda sabitlenir.
 */
export function StickyScroll({ steps, visual, theme, className }: StickyScrollProps) {
  const [active, setActive] = useState(0)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const root = useScrollProgress<HTMLDivElement>()
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(items.current.indexOf(e.target as HTMLLIElement))
      },
      { rootMargin: '-60% 0px -40% 0px' },
    )
    items.current.forEach((el) => el && seen.observe(el))
    return () => seen.disconnect()
  }, [steps.length])
  return (
    <section data-theme={theme} className={cn('bg-ground', className)}>
      <div ref={root} className="mx-auto max-w-wide md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="sticky top-14 z-10 h-[46svh] overflow-hidden bg-ground md:order-2 md:h-[calc(100svh-3.5rem)]">{visual(active)}</div>
        <ol className="relative px-gutter pb-[20svh] md:pb-0">
          {steps.map((s, i) => (
            <li
              key={i}
              ref={(el) => { items.current[i] = el }}
              className="flex min-h-[52svh] flex-col justify-center md:min-h-[calc(100svh-3.5rem)]"
            >
              <h2 className={cn('text-title-2 font-semibold transition-colors duration-stage', i === active ? 'text-ink' : 'text-ink-2')}>{s.title}</h2>
              <p className="mt-4 max-w-[30em] text-lead text-ink-2">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
