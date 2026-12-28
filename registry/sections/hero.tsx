import type { ReactNode } from 'react'

export interface HeroProps {
  title: ReactNode
  lead: ReactNode
  actions?: ReactNode
  /** Ürünün kendisi: gerçek ekran, fotoğraf ya da canlı örnek. Süs görseli koyma. */
  visual?: ReactNode
}

/** Hizmet ve yazılım için açılış: solda büyük söz, altında ürünün kendisi. */
export function Hero({ title, lead, actions, visual }: HeroProps) {
  return (
    <section id="top" className="px-gutter pt-[clamp(3.5rem,2rem+6vw,8rem)]">
      <div className="mx-auto max-w-page">
        {/* avlu-izin: açılış başlığı geniş ekranda title-1 ile display arasında durur */}
        <h1 data-avlu-izin="yazi-olcegi: açılış başlığı title-1 ile display arasında" className="max-w-[14em] text-title-1 font-semibold md:text-[clamp(3.25rem,1.4rem+4.6vw,5.75rem)] md:leading-none md:tracking-[-0.038em]">{title}</h1>
        <div className="mt-7 flex flex-col gap-7 md:mt-9 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[34em] text-lead text-ink-2">{lead}</p>
          {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
      {visual && <div className="mx-auto mt-[clamp(2.5rem,1.5rem+4vw,5rem)] max-w-wide">{visual}</div>}
    </section>
  )
}
