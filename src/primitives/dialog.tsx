'use client'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as Base } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { useCallback, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'

const backdrop =
  'fixed inset-0 z-50 bg-scrim transition-opacity duration-250 data-ending-style:duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0'

/** Telefonda alttan gelen sayfa, geniş ekranda ortada pencere. */
const popup = cn(
  'fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-[1.5rem] bg-surface text-ink shadow-float outline-none',
  'transition-[translate,scale,opacity] duration-300 ease-avlu data-ending-style:duration-200 data-ending-style:translate-y-full data-starting-style:translate-y-full',
  'sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-3rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[1.25rem]',
  'sm:data-ending-style:-translate-y-1/2 sm:data-ending-style:scale-97 sm:data-ending-style:opacity-0 sm:data-starting-style:-translate-y-1/2 sm:data-starting-style:scale-97 sm:data-starting-style:opacity-0',
)

const footerClass =
  'flex flex-col-reverse gap-2 px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end'

export function Dialog({ trigger, open, defaultOpen, onOpenChange, title, description, footer, children, className }: {
  /** Pencereyi açan öğe, ör. `<Button>Düzenle</Button>` */
  trigger?: ReactElement
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Alttaki eylemler. Kapatan düğme: `<DialogClose render={<Button variant="soft" />}>Vazgeç</DialogClose>` */
  footer?: ReactNode
  children?: ReactNode
  className?: string
}) {
  const t = useLabels()
  return (
    <Base.Root open={open} defaultOpen={defaultOpen} onOpenChange={(o) => onOpenChange?.(o)}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop data-avlu="" className={backdrop} />
        <Base.Popup data-avlu="" className={cn(popup, className)}>
          <div className="flex items-start justify-between gap-4 px-6 pt-6">
            <div className="min-w-0">
              <Base.Title className="text-title-3 font-semibold">{title}</Base.Title>
              {description && <Base.Description className="mt-1.5 text-small text-ink-2">{description}</Base.Description>}
            </div>
            <Base.Close render={<Button variant="plain" size="icon-sm" className="-mt-1 -mr-2 text-ink-2" />} aria-label={t.close}>
              <X aria-hidden />
            </Base.Close>
          </div>
          {children && <div className="min-h-0 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>}
          {footer && <div className={footerClass}>{footer}</div>}
          {!footer && <div className="pb-[env(safe-area-inset-bottom)]" />}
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
}

/**
 * Riskli işlemden önce onay.
 *   const [confirm, confirmDialog] = useConfirm()
 *   if (await confirm({ title: 'Sipariş iptal edilsin mi?', action: 'Siparişi iptal et', danger: true })) …
 * `confirmDialog` bileşenin çıktısına konur. Odak "Vazgeç" düğmesinde başlar.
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
          <div className="px-6 pt-6">
            <AlertDialog.Title className="text-title-3 font-semibold">{options?.title}</AlertDialog.Title>
            {options?.description && <AlertDialog.Description className="mt-2 text-body text-ink-2">{options.description}</AlertDialog.Description>}
          </div>
          <div className={footerClass}>
            <Button ref={cancelRef} variant="soft" onClick={() => settle(false)}>{options?.cancel ?? t.cancel}</Button>
            <Button variant={options?.danger ? 'danger' : 'solid'} onClick={() => settle(true)}>{options?.action}</Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
  return [confirm, node]
}
