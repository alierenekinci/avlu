'use client'
import { Button, Checkbox, Dialog, useDock, useStored } from 'avlu-kit'
import { useState, type ReactNode } from 'react'

export interface ConsentCategory {
  id: string
  label: string
  /** Ne toplandığı ve ne işe yaradığı, tek cümle */
  text: string
}

export interface ConsentChoice {
  /** Metin ya da kapsam değişince artır; o zaman yeniden sorulur */
  version: number
  allowed: string[]
  date: string
}

const KEY = 'avlu:izin'

/** Seçim: `const consent = useConsent(); if (consent?.allowed.includes('olcum')) …` İzin gelmeden hiçbir ölçüm betiği yükleme. */
export const useConsent = (version = 1) => {
  const [choice] = useStored<ConsentChoice | null>(KEY, null)
  return choice?.version === version ? choice : null
}

export interface ConsentBannerProps {
  categories: ConsentCategory[]
  version?: number
  title?: string
  text: ReactNode
  labels?: { accept: string; reject: string; choose: string; save: string; required: string; requiredText: string }
}

const defaults: NonNullable<ConsentBannerProps['labels']> = {
  accept: 'Hepsini kabul et',
  reject: 'Hepsini reddet',
  choose: 'Tek tek seç',
  save: 'Seçimimi kaydet',
  required: 'Zorunlu',
  requiredText: 'Oturum ve güvenlik için gerekli. Kapatılamaz.',
}

/**
 * Çerez izni. Kabul ve ret aynı ağırlıktadır, hiçbir kutu önceden işaretli gelmez. Sayfayı kilitlemez ve içeriği örtmez;
 * bunun için sayfanın en sonuna (footer'dan sonra) koy. Hukuki metni kendi avukatına onaylat.
 */
export function ConsentBanner({ categories, version = 1, title = 'Çerezler', text, labels: t = defaults }: ConsentBannerProps) {
  const [choice, setChoice, ready] = useStored<ConsentChoice | null>(KEY, null)
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const dock = useDock<HTMLElement>()
  const save = (allowed: string[]) => { setChoice({ version, allowed, date: new Date().toISOString() }); setOpen(false) }
  if (!ready || choice?.version === version) return null
  return (
    <section ref={dock} aria-label={title} className="sticky bottom-0 z-30 border-t border-line bg-surface px-gutter pt-4 pb-[max(1rem,var(--avlu-safe-bottom))] print:hidden">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <p className="max-w-read min-w-0 flex-1 basis-72 text-small text-ink-2">{text}</p>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Button size="sm" variant="plain" className="max-sm:order-last max-sm:col-span-2" onClick={() => setOpen(true)}>{t.choose}</Button>
          <Button size="sm" variant="outline" onClick={() => save([])}>{t.reject}</Button>
          <Button size="sm" variant="outline" onClick={() => save(categories.map((c) => c.id))}>{t.accept}</Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen} title={title} footer={<><Button variant="soft" onClick={() => save([])}>{t.reject}</Button><Button variant="soft" onClick={() => save(picked)}>{t.save}</Button></>}>
        <Checkbox checked disabled description={t.requiredText}>{t.required}</Checkbox>
        {categories.map((c) => (
          <Checkbox key={c.id} checked={picked.includes(c.id)} description={c.text} onCheckedChange={(on) => setPicked(on ? [...picked, c.id] : picked.filter((x) => x !== c.id))}>{c.label}</Checkbox>
        ))}
      </Dialog>
    </section>
  )
}
