'use client'
import { Toast as Base } from '@base-ui/react/toast'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useCallback, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'

export type ToastTone = 'info' | 'ok' | 'danger'

const icon = {
  info: <Info className="text-accent" aria-hidden />,
  ok: <CircleCheck className="text-ok" aria-hidden />,
  danger: <CircleAlert className="text-danger" aria-hidden />,
}

function ToastList() {
  const t = useLabels()
  const { toasts } = Base.useToastManager()
  return toasts.map((toast) => (
    <Base.Root
      key={toast.id}
      toast={toast}
      data-avlu=""
      swipeDirection={['down', 'right']}
      className="rounded-2xl bg-surface text-ink shadow-float outline-1 outline-line transition-[translate,opacity] duration-300 ease-avlu data-ending-style:translate-y-4 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:opacity-0"
    >
      <Base.Content className="flex items-start gap-3 py-3 pr-2 pl-4">
        <span className="mt-[0.45rem] [&_svg]:size-5">{icon[(toast.type as ToastTone) ?? 'info'] ?? icon.info}</span>
        <div className="min-w-0 flex-1 py-1.5">
          <Base.Title className="text-small font-medium" />
          <Base.Description className="text-small text-ink-2" />
          <Base.Action className="mt-1 cursor-pointer text-small font-medium text-accent underline underline-offset-4" />
        </div>
        <Base.Close render={<Button variant="plain" size="icon-sm" className="text-ink-2" />} aria-label={t.close}>
          <X aria-hidden />
        </Base.Close>
      </Base.Content>
    </Base.Root>
  ))
}

/** AvluProvider bunu kendisi kurar; ayrıca kullanman gerekmez. */
export function ToastRegion({ children }: { children: ReactNode }) {
  const t = useLabels()
  return (
    <Base.Provider timeout={6000}>
      {children}
      <Base.Portal>
        <Base.Viewport
          aria-label={t.notifications}
          className={cn('fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-60 flex flex-col gap-2 sm:left-auto sm:w-96')}
        >
          <ToastList />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  )
}

/**
 *   const toast = useToast()
 *   toast({ title: 'Sipariş kaydedildi', tone: 'ok' })
 * Hata bildirimi kendiliğinden kapanmaz.
 */
export function useToast() {
  const { add } = Base.useToastManager()
  return useCallback(
    ({ title, description, tone = 'info', action }: {
      title: ReactNode
      description?: ReactNode
      tone?: ToastTone
      action?: { label: ReactNode; onClick: () => void }
    }) =>
      add({
        title,
        description,
        type: tone,
        priority: tone === 'danger' ? 'high' : 'low',
        timeout: tone === 'danger' ? 0 : undefined,
        actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
      }),
    [add],
  )
}
