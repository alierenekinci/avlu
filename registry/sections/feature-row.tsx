import { cn } from 'avlu-kit'
import type { ReactNode } from 'react'

export interface FeatureRowProps {
  title: ReactNode
  text: ReactNode
  /** Kısa kanıtlar; en çok üç */
  points?: ReactNode[]
  visual: ReactNode
  /** Görsel solda */
  flip?: boolean
}

export function FeatureRow({ title, text, points, visual, flip }: FeatureRowProps) {
  return (
    <div className="grid items-center gap-x-[clamp(2.5rem,6vw,6rem)] gap-y-8 md:grid-cols-2">
      <div className={cn(flip && 'md:order-2')}>
        <h3 className="text-title-2 font-semibold">{title}</h3>
        <p className="mt-4 max-w-[32em] text-lead text-ink-2">{text}</p>
        {points && (
          <ul className="mt-6 max-w-[32em]">
            {points.map((p, i) => <li key={i} className="border-t border-line py-3 text-body">{p}</li>)}
          </ul>
        )}
      </div>
      <div className="min-w-0">{visual}</div>
    </div>
  )
}
