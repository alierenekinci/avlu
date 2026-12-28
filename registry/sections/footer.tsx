import type { ReactNode } from 'react'

export interface FooterProps {
  brand: ReactNode
  groups: { title: string; links: { label: string; href: string }[] }[]
  /** Fiyat, stok, ölçüm koşulu gibi dipnotlar */
  notes?: ReactNode
  legal: ReactNode
}

export function Footer({ brand, groups, notes, legal }: FooterProps) {
  return (
    <footer className="border-t border-line bg-sunken px-gutter py-12 text-small text-ink-2">
      <div className="mx-auto max-w-page">
        {notes && <div className="mb-10 max-w-[70em] space-y-2 border-b border-line pb-8 text-caption">{notes}</div>}
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)]">
          <div className="text-lead font-semibold text-ink">{brand}</div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {groups.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h2 className="font-medium text-ink">{g.title}</h2>
                <ul className="mt-2">
                  {g.links.map((l) => (
                    <li key={l.label}><a href={l.href} className="inline-flex min-h-8 items-center rounded-sm hover:text-ink hover:underline hover:underline-offset-4 pointer-coarse:min-h-11 pointer-coarse:min-w-11">{l.label}</a></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <p className="mt-12 text-caption">{legal}</p>
      </div>
    </footer>
  )
}
