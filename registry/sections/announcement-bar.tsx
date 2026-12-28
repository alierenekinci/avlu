'use client'
import { Button, useLabels, useStored } from 'avlu-kit'
import { ArrowRight, X } from 'lucide-react'
import type { ReactNode } from 'react'

export interface AnnouncementBarProps {
  /** Duyurunun adı. Kapatan kişi bu adla hatırlanır; yeni duyuruda adı değiştir ki yeniden görünsün */
  id: string
  /** Tek cümle. Telefonda iki satırı geçmesin */
  children: ReactNode
  link?: { label: string; href: string }
}

/** Sayfanın en üstündeki duyuru. Aynı anda bir tane; ürünün kendisini anlatmak için kullanma. */
export function AnnouncementBar({ id, children, link }: AnnouncementBarProps) {
  const t = useLabels()
  const [closed, setClosed] = useStored(`avlu:duyuru:${id}`, false)
  if (closed) return null
  return (
    <div data-theme="dark" className="relative bg-surface px-gutter text-small text-ink print:hidden">
      <p className="mx-auto flex min-h-11 max-w-wide flex-wrap items-center justify-center gap-x-4 px-8 py-1.5 text-center">
        <span>{children}</span>
        {link && <a href={link.href} className="group inline-flex items-center gap-1.5 rounded-sm font-medium text-accent hover:underline hover:underline-offset-4 pointer-coarse:min-h-11">{link.label}<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></a>}
      </p>
      <Button variant="plain" size="icon-sm" aria-label={t.dismiss} onClick={() => setClosed(true)} className="absolute top-1 right-2 text-ink-2"><X aria-hidden /></Button>
    </div>
  )
}
