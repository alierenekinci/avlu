'use client'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'

export type BannerTone = 'info' | 'ok' | 'warn' | 'danger'

const tones = {
  info: ['bg-accent-soft', 'text-accent', Info],
  ok: ['bg-ok-soft', 'text-ok', CircleCheck],
  warn: ['bg-warn-soft', 'text-warn', TriangleAlert],
  danger: ['bg-danger-soft', 'text-danger', CircleAlert],
} as const

/**
 * Sayfanın üstünde kalan duyuru: kota, bakım, eksik bilgi. Bir işin sonucu için `useToast`,
 * yüklenemeyen bölüm için `ErrorState` kullan.
 */
export function Banner({ tone = 'info', title, children, action, onDismiss, className }: {
  tone?: BannerTone
  title: ReactNode
  children?: ReactNode
  /** Tek eylem: `<Button size="sm" variant="outline">Planı yükselt</Button>` */
  action?: ReactNode
  /** Verilirse kapatma düğmesi çıkar; kapandığını hatırlamak uygulamanın işidir */
  onDismiss?: () => void
  className?: string
}) {
  const t = useLabels()
  const [background, color, Icon] = tones[tone]
  return (
    <div data-avlu-part="banner" role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-panel px-panel py-3 text-ink', background, className)}>
      <span className="flex h-control-sm shrink-0 items-center"><Icon className={cn('size-5', color)} aria-hidden /></span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex min-h-control-sm min-w-0 flex-1 basis-60 flex-col justify-center text-small">
          <p className="font-semibold">{title}</p>
          {children && <div>{children}</div>}
        </div>
        {action}
      </div>
      {onDismiss && <Button variant="plain" size="icon-sm" className="-mr-1.5" aria-label={t.dismiss} onClick={onDismiss}><X aria-hidden /></Button>}
    </div>
  )
}
