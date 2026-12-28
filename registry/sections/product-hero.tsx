import { cn } from 'avlu-kit'
import type { ReactNode } from 'react'

export interface ProductHeroProps {
  /** Ürünün adı. Kısa olmalı: dev boyutta yazılır. */
  name: ReactNode
  tagline: ReactNode
  actions?: ReactNode
  /** Ürün görseli; sahnenin altına oturur */
  visual: ReactNode
  /** Görselin üstünde, en altta duran etkileşim ya da not */
  controls?: ReactNode
  theme?: 'dark' | 'light'
  className?: string
}

/** Ürün açılışı: ad, tek cümle ve ürünün kendisi. İlk ekranı doldurur. */
export function ProductHero({ name, tagline, actions, visual, controls, theme, className }: ProductHeroProps) {
  return (
    <section id="top" data-theme={theme} className={cn('relative isolate flex min-h-[max(44rem,calc(100svh-3.5rem))] flex-col overflow-hidden bg-ground', className)}>
      <div className="relative z-10 px-gutter pt-[clamp(2rem,4.5svh,5rem)] text-center">
        <h1 className="text-display font-semibold">{name}</h1>
        <p className="mx-auto mt-4 max-w-[38em] text-lead text-ink-2">{tagline}</p>
        {actions && <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">{actions}</div>}
      </div>
      <div className="relative -z-0 min-h-64 flex-1">{visual}</div>
      {controls && <div className="absolute inset-x-0 bottom-0 z-10 px-gutter pb-4">{controls}</div>}
    </section>
  )
}
