'use client'
import { Popover as Base } from '@base-ui/react/popover'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { prefersReducedMotion } from '../lib/appearance.ts'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { useStored } from '../lib/stored.ts'
import { Button } from '../primitives/button.tsx'
import { popupClass } from '../primitives/popup.ts'

export interface TourStep {
  /** Gösterilen öğenin seçicisi: `[data-tur="arama"]` */
  target: string
  title: ReactNode
  text: ReactNode
}

const visible = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].find((e) => e.checkVisibility() && e.offsetWidth > 0)

/**
 * İlk kullanım turu: 3-5 adım. Bir kez kendiliğinden açılır ve `id` ile hatırlanır; ekranda olmayan öğenin adımı atlanır.
 * Yeniden başlatmak için `open` ver. Ekranı anlatmak için tur gerekiyorsa önce ekranı sadeleştirmeyi dene.
 */
export function Tour({ id, steps, open: controlled, onOpenChange }: {
  id: string
  steps: TourStep[]
  /** Verilirse kendiliğinden açılmaz: "Turu yeniden başlat" düğmesi için */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const t = useLabels()
  const [seen, setSeen, ready] = useStored(`avlu:tour:${id}`, false)
  const [found, setFound] = useState<TourStep[]>([])
  const [at, setAt] = useState(0)
  const [box, setBox] = useState<DOMRect | null>(null)
  const anchor = useRef<HTMLElement | null>(null)
  const next = useRef<HTMLButtonElement>(null)
  const open = controlled ?? (ready && !seen)
  const step = found[at]

  useEffect(() => {
    if (!open) return
    setFound(steps.filter((s) => visible(s.target)))
    setAt(0)
    // Adımlar çoğu zaman her çizimde yeni dizidir; tur açıldığı andaki ekrana göre kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    const el = open && step ? visible(step.target) : undefined
    anchor.current = el ?? null
    if (!el) { setBox(null); return }
    el.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    const place = () => setBox(el.getBoundingClientRect())
    place()
    const observer = new ResizeObserver(place)
    observer.observe(el)
    window.addEventListener('scroll', place, { capture: true, passive: true })
    window.addEventListener('resize', place)
    return () => { observer.disconnect(); window.removeEventListener('scroll', place, { capture: true }); window.removeEventListener('resize', place) }
  }, [open, step])

  const close = () => { setSeen(true); onOpenChange?.(false) }
  const last = at === found.length - 1
  const go = (n: number) => { if (n >= found.length) close(); else setAt(Math.max(0, n)) }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(at + 1)
    else if (e.key === 'ArrowLeft') go(at - 1)
    else return
    e.preventDefault()
  }
  if (!open || !step || !box) return null
  return (
    <Base.Root open modal onOpenChange={(o) => { if (!o) close() }}>
      <Base.Portal>
        <div data-avlu="" aria-hidden className="pointer-events-none fixed z-50 rounded-field shadow-[0_0_0_200vmax_var(--avlu-scrim)] outline-2 outline-offset-4 outline-accent transition-[left,top,width,height] duration-move ease-avlu" style={{ left: box.left, top: box.top, width: box.width, height: box.height }} />
        <Base.Positioner anchor={anchor} sideOffset={14} collisionPadding={12} className="z-60 outline-none">
          <Base.Popup data-avlu="" initialFocus={next} onKeyDown={onKeyDown} className={cn(popupClass, 'w-80 max-w-(--available-width) p-4')}>
            <div className="flex items-start justify-between gap-3">
              <Base.Title className="text-body font-semibold">{step.title}</Base.Title>
              <Base.Close render={<Button variant="plain" size="icon-sm" className="-mt-1.5 -mr-1.5 text-ink-2" />} aria-label={`${t.tour}: ${t.close}`}><X aria-hidden /></Base.Close>
            </div>
            <Base.Description render={<div />} className="mt-1 text-small text-ink-2">{step.text}</Base.Description>
            <div className="mt-4 flex items-center gap-2">
              <span className="mr-auto text-caption text-ink-2 tabular-nums">{at + 1} / {found.length}</span>
              {at > 0 && <Button size="sm" variant="soft" onClick={() => go(at - 1)}>{t.back}</Button>}
              <Button ref={next} size="sm" onClick={() => go(at + 1)}>{last ? t.finish : t.next}</Button>
            </div>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
