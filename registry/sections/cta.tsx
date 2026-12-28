import { Section } from 'avlu-kit'
import type { ReactNode } from 'react'

/** Sayfanın sonunda tek çağrı. Baştaki düğmeyle aynı işi aynı adla ister; yeni bir vaat eklemez. */
export function Cta({ id, title, text, actions, theme = 'dark' }: { id?: string; title: ReactNode; text?: ReactNode; actions: ReactNode; theme?: 'dark' | 'light' }) {
  return (
    <Section id={id} theme={theme}>
      <div className="max-w-[44rem]">
        <h2 className="text-title-1 font-semibold">{title}</h2>
        {text && <p className="mt-5 text-lead text-ink-2">{text}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>
      </div>
    </Section>
  )
}
