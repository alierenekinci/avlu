'use client'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as Base } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { useCallback, useRef, useState, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'
import { HoldButton } from './hold-button.tsx'

const backdrop =
  'fixed inset-0 z-50 bg-scrim transition-opacity duration-enter data-ending-style:duration-exit data-ending-style:opacity-0 data-starting-style:opacity-0'

/** Telefonda alttan gelen sayfa, geniş ekranda ortada pencere. */
const popup = cn(
  'fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-dialog bg-surface text-ink shadow-float outline-none',
  'transition-[translate,scale,opacity] duration-enter ease-avlu data-ending-style:duration-exit data-ending-style:translate-y-full data-starting-style:translate-y-full',
  'sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-3rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-dialog',
  'sm:data-ending-style:-translate-y-1/2 sm:data-ending-style:scale-97 sm:data-ending-style:opacity-0 sm:data-starting-style:-translate-y-1/2 sm:data-starting-style:scale-97 sm:data-starting-style:opacity-0',
)

/** Telefonda alttan açılan pencerenin tutamacı: 80 px aşağı çekilip bırakılınca kapanır. Klavye için kapat düğmesi vardır. */
export function DragHandle({ onClose }: { onClose?: () => void }) {
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const handle = e.currentTarget
    const sheet = handle.closest<HTMLElement>('[role=dialog], [role=alertdialog]')
    if (!sheet || e.button !== 0) return
    const from = e.clientY
    let distance = 0
    const move = (m: globalThis.PointerEvent) => {
      distance = Math.max(0, m.clientY - from)
      sheet.style.transition = 'none'
      sheet.style.translate = `0 ${distance}px`
    }
    const end = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('lostpointercapture', end)
      sheet.style.transition = ''
      if (distance > 80) {
        if (onClose) onClose()
        else sheet.querySelector<HTMLElement>('[data-avlu-close]')?.click()
        // Kapanış, bırakılan yerden sürsün: konum ancak kapanış başlayınca bırakılır.
        requestAnimationFrame(() => requestAnimationFrame(() => { sheet.style.translate = '' }))
      } else sheet.style.translate = ''
    }
    handle.setPointerCapture(e.pointerId)
    handle.addEventListener('pointermove', move)
    handle.addEventListener('lostpointercapture', end)
  }
  return (
    <div onPointerDown={drag} className="absolute inset-x-0 top-0 z-1 flex h-6 touch-none justify-center pt-2 sm:hidden" aria-hidden>
      <span className="h-1 w-9 rounded-full bg-line-strong/60" />
    </div>
  )
}

const footerClass =
  'flex flex-col-reverse gap-2 px-6 pt-4 pb-[max(1.5rem,var(--avlu-safe-bottom))] sm:flex-row sm:justify-end'

export function Dialog({ trigger, open, defaultOpen, onOpenChange, title, description, footer, size = 'md', children, className }: {
  /** Pencereyi açan öğe, ör. `<Button>Düzenle</Button>` */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Alttaki eylemler. Kapatan düğme: `<DialogClose render={<Button variant="soft" />}>Vazgeç</DialogClose>` */
  footer?: ReactNode
  /** `lg`: önizleme ya da iki sütunlu form (768 px) */
  size?: 'md' | 'lg'
  children?: ReactNode
  className?: string
}) {
  const t = useLabels()
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(o) => onOpenChange?.(o)}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop data-avlu="" className={backdrop} />
        <Base.Popup data-avlu="" className={cn(popup, size === 'lg' && 'sm:max-w-3xl', className)}>
          <DragHandle />
          <div className="flex items-start justify-between gap-4 px-6 pt-6">
            <div className="min-w-0">
              <Base.Title className="text-title-3 font-semibold">{title}</Base.Title>
              {description && <Base.Description className="mt-1.5 text-small text-ink-2">{description}</Base.Description>}
            </div>
            <Base.Close render={<Button variant="plain" size="icon-sm" className="-mt-1 -mr-2 text-ink-2" />} data-avlu-close="" aria-label={t.close}>
              <X aria-hidden />
            </Base.Close>
          </div>
          {children && <div className="min-h-0 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>}
          {footer && <div className={footerClass}>{footer}</div>}
          {!footer && <div className="pb-[var(--avlu-safe-bottom)]" />}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}

export const DialogClose = Base.Close

export interface ConfirmOptions {
  title: ReactNode
  description?: ReactNode
  /** Yapılacak işin adı: "Siparişi iptal et" ("Tamam" değil). */
  action: string
  cancel?: string
  danger?: boolean
  /** Çok şey silinen işte (hesap, bütün kayıtlar): düğme basılı tutulur */
  hold?: boolean
}

/**
 * Riskli işlemden önce onay.
 *   const [confirm, confirmDialog] = useConfirm()
 *   if (await confirm({ title: 'Sipariş iptal edilsin mi?', action: 'Siparişi iptal et', danger: true })) …
 * `confirmDialog` bileşenin çıktısına konur. Odak "Vazgeç" düğmesinde başlar; silen düğme onun yanında değil, solda durur.
 */
export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const t = useLabels()
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const [open, setOpen] = useState(false)
  const resolver = useRef<((ok: boolean) => void) | null>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const settle = useCallback((ok: boolean) => {
    resolver.current?.(ok)
    resolver.current = null
    setOpen(false)
  }, [])
  const confirm = useCallback((o: ConfirmOptions) => {
    resolver.current?.(false)
    setOptions(o)
    setOpen(true)
    return new Promise<boolean>((resolve) => { resolver.current = resolve })
  }, [])
  const node = (
    <AlertDialog.Root open={open} onOpenChange={(o) => { if (!o) settle(false) }}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop data-avlu="" className={backdrop} />
        <AlertDialog.Popup data-avlu="" initialFocus={cancelRef} className={cn(popup, 'sm:max-w-md')}>
          <DragHandle onClose={() => settle(false)} />
          <div className="px-6 pt-6">
            <AlertDialog.Title className="text-title-3 font-semibold">{options?.title}</AlertDialog.Title>
            {options?.description && <AlertDialog.Description className="mt-2 text-body text-ink-2">{options.description}</AlertDialog.Description>}
          </div>
          <div className={cn(footerClass, options?.danger && 'sm:flex-row-reverse sm:justify-between')}>
            <Button ref={cancelRef} variant="soft" onClick={() => settle(false)}>{options?.cancel ?? t.cancel}</Button>
            {options?.hold
              ? <HoldButton onConfirm={() => settle(true)}>{options.action}</HoldButton>
              : <Button variant={options?.danger ? 'danger' : 'solid'} onClick={() => settle(true)}>{options?.action}</Button>}
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
  return [confirm, node]
}
