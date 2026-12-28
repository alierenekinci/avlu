import { cn } from 'avlu-kit'
import type { ReactNode } from 'react'

export interface GridCard {
  title: ReactNode
  text: ReactNode
  /** Kartın tamamı bağlantı olur */
  href?: string
  media?: ReactNode
  /** "4 dk. okuma", tarih, fiyat */
  meta?: ReactNode
}

/**
 * Eşit önemde kayıtlar: yazılar, kullanım örnekleri, ürünler. Sütun sayısı kart sayısına uyar, son satırda yarım boşluk kalmaz.
 * Özellikleri üç eşit kartla anlatma; onun için `bento-grid` ya da `feature-row` kullan.
 */
export function CardGrid({ items }: { items: GridCard[] }) {
  const columns = items.length === 1 ? 'max-w-xl' : items.length === 2 || items.length === 4 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
  return (
    <ul className={cn('grid gap-x-6 gap-y-10', columns)}>
      {items.map((c, i) => (
        <li key={i} className={cn('group relative flex min-w-0 flex-col', items.length % 2 === 1 && items.length > 1 && i === items.length - 1 && 'sm:max-lg:col-span-2')}>
          {c.media && <div className="mb-5 overflow-hidden rounded-popup bg-sunken">{c.media}</div>}
          <h3 className="text-title-3 font-semibold">
            {c.href ? <a href={c.href} className="rounded-sm underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-popup focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent">{c.title}</a> : c.title}
          </h3>
          <p className="mt-2 max-w-[34em] text-body text-ink-2">{c.text}</p>
          {c.meta && <div className="mt-3 text-small text-ink-2">{c.meta}</div>}
        </li>
      ))}
    </ul>
  )
}
