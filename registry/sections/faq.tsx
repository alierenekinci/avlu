import { Accordion, type AccordionEntry } from 'avlu-kit'
import type { ReactNode } from 'react'

/** Soruları müşterinin ağzından, cevabı ilk cümlede ver. */
export function Faq({ title, items, aside }: { title: ReactNode; items: AccordionEntry[]; aside?: ReactNode }) {
  return (
    <div className="grid gap-x-16 gap-y-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <h2 className="text-title-2 font-semibold">{title}</h2>
        {aside && <div className="mt-4 max-w-[26em] text-body text-ink-2">{aside}</div>}
      </div>
      <Accordion items={items} />
    </div>
  )
}
