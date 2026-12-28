'use client'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { useStored } from '../lib/stored.ts'
import { Button } from './button.tsx'
import { CopyButton } from './copy-button.tsx'
import { controlClass } from './field.tsx'

/** Uzun metni birkaç satırda solarak keser. Sığıyorsa düğme hiç çıkmaz. */
export function ShowMore({ lines = 4, children, className }: { lines?: number; children: ReactNode; className?: string }) {
  const t = useLabels()
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el || open) return
    const observer = new ResizeObserver(() => setCut(el.scrollHeight > el.clientHeight + 2))
    observer.observe(el)
    return () => observer.disconnect()
  }, [open, children])
  return (
    <div className={className}>
      <div
        ref={box}
        // Kesilen kısımdaki bir bağlantıya klavyeyle gelinirse metin açılır; odak görünmeyen yerde kalmaz.
        onFocus={() => setOpen(true)}
        className={cn(!open && 'overflow-hidden', !open && cut && 'mask-b-from-[calc(100%-1.8lh)]')}
        style={open ? undefined : { maxHeight: `${lines}lh` }}
      >
        {children}
      </div>
      {(cut || open) && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 cursor-pointer rounded-sm text-small font-medium text-accent hover:underline hover:underline-offset-4 pointer-coarse:min-h-11">
          {open ? t.showLess : t.showAll}
        </button>
      )}
    </div>
  )
}

/** Kısa ipucu: az kayıtlı listede sıradaki adım, yeni özellik. Kapatılınca bir daha çıkmaz (`id` ile hatırlanır). */
export function Hint({ id, icon, children, action, className }: {
  id: string
  icon?: ReactNode
  children: ReactNode
  /** Tek eylem: `<Button size="sm" variant="outline">İçe aktar</Button>` */
  action?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const [closed, setClosed, ready] = useStored(`avlu:hint:${id}`, false)
  if (!ready || closed) return null
  return (
    <aside className={cn('flex items-center gap-3 rounded-panel bg-sunken py-2 pr-2 pl-panel text-small', className)}>
      {icon && <span className="shrink-0 text-ink-2 [&_svg]:size-5" aria-hidden>{icon}</span>}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2 py-1"><p className="min-w-0 flex-1 basis-56">{children}</p>{action}</div>
      <Button variant="plain" size="icon-sm" className="text-ink-2 max-sm:self-start" aria-label={t.dismiss} onClick={() => setClosed(true)}><X aria-hidden /></Button>
    </aside>
  )
}

/** Kopyalanacak değer: bağlantı, API adresi, IBAN. Uzunsa kesilir ama tamamı kopyalanır. */
export function CopyField({ label, hideLabel, value, mono, className }: {
  label: string
  hideLabel?: boolean
  value: string
  /** Kod ve adres gibi eş aralıklı yazı isteyen değerde */
  mono?: boolean
  className?: string
}) {
  const t = useLabels()
  return (
    <div className={cn('min-w-0', className)}>
      <p className={cn('mb-1.5 text-small font-medium', hideLabel && 'sr-only')}>{label}</p>
      <div className={cn(controlClass, 'flex h-control items-center gap-2 bg-sunken pr-1')}>
        <span className={cn('min-w-0 flex-1 truncate select-all', mono && 'font-mono text-small')}>{value}</span>
        <CopyButton value={value} label={`${t.copy}: ${label}`} />
      </div>
    </div>
  )
}
