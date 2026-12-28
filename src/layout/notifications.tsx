'use client'
import { Popover as Base } from '@base-ui/react/popover'
import { Bell } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import type { DateInput } from '../lib/format.ts'
import { useFormat, useLabels } from '../lib/provider.tsx'
import { Button } from '../primitives/button.tsx'
import { popupClass } from '../primitives/popup.ts'
import { ErrorState, Skeleton } from '../primitives/states.tsx'

export interface NotificationItem {
  id: string
  title: ReactNode
  text?: ReactNode
  date: DateInput
  unread?: boolean
  onSelect?: () => void
}

/**
 * Bildirim zili ve listesi. Bildirim başka yerde yapılacak işi haber verir; o an yapılan işin sonucu için `useToast`.
 * `items` yokken (`undefined`) iskelet, `error` varken hata ve tekrar dene görünür: alınamayan liste boş sayılmaz.
 */
export function Notifications({ items, unread, error, onRetry, onReadAll, onMore, footer, onOpenChange }: {
  items: NotificationItem[] | undefined
  /** Toplam okunmamış; verilmezse listeden sayılır */
  unread?: number
  error?: ReactNode
  onRetry?: () => void
  onReadAll?: () => void
  /** Daha eskisi varsa */
  onMore?: () => void
  /** "Bildirim ayarları" bağlantısı */
  footer?: ReactNode
  /** Açılınca listeyi yenilemek için */
  onOpenChange?: (open: boolean) => void
}) {
  const t = useLabels()
  const format = useFormat()
  const [open, setOpen] = useState(false)
  const count = unread ?? items?.filter((i) => i.unread).length ?? 0
  const change = (o: boolean) => { setOpen(o); onOpenChange?.(o) }
  return (
    <Base.Root open={open} onOpenChange={(o) => change(o)}>
      <Base.Trigger render={<Button variant="plain" size="icon-sm" className="relative text-ink-2" />} aria-label={count > 0 ? t.notificationsUnread(count) : t.notifications}>
        <Bell aria-hidden />
        {count > 0 && <span aria-hidden className="absolute top-0 left-1/2 min-w-4 rounded-full bg-accent px-1 text-center text-caption leading-4 font-semibold text-accent-ink tabular-nums">{count > 99 ? '99+' : count}</span>}
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner align="end" sideOffset={6} collisionPadding={12} className="z-50 outline-none">
          <Base.Popup data-avlu="" className={cn(popupClass, 'flex max-h-[min(32rem,var(--available-height))] w-[min(24rem,var(--available-width))] flex-col p-0')}>
            <div className="flex min-h-12 items-center justify-between gap-4 border-b border-line py-1.5 pr-2 pl-4">
              <Base.Title className="text-body font-semibold">{t.notifications}</Base.Title>
              {onReadAll && count > 0 && <Button variant="plain" size="sm" onClick={onReadAll}>{t.markAllRead}</Button>}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {error ? <ErrorState className="m-3" onRetry={onRetry}>{error}</ErrorState>
                : !items ? <Skeleton className="p-4" rows={3} rowClassName="h-12" />
                  : items.length === 0 ? <p className="px-4 py-10 text-center text-small text-ink-2">{t.noNotifications}</p>
                    : (
                      <ul>
                        {items.map((i) => (
                          <li key={i.id} className="border-b border-line last:border-0">
                            <button type="button" disabled={!i.onSelect} onClick={() => { change(false); i.onSelect?.() }} className="flex w-full gap-3 px-4 py-3 text-left enabled:cursor-pointer enabled:hover:bg-sunken focus-visible:-outline-offset-2">
                              <span className={cn('mt-[0.5em] size-2 shrink-0 rounded-full', i.unread && 'bg-accent')} aria-hidden />
                              <span className="min-w-0">
                                <span className={cn('block text-small', i.unread && 'font-semibold')}>{i.title}{i.unread && <span className="sr-only"> ({t.unread})</span>}</span>
                                {i.text && <span className="block text-caption text-ink-2">{i.text}</span>}
                                <span className="block text-caption text-ink-2">{format.relative(i.date)}</span>
                              </span>
                            </button>
                          </li>
                        ))}
                        {onMore && <li className="p-2 text-center"><Button variant="plain" size="sm" onClick={onMore}>{t.showOlder}</Button></li>}
                      </ul>
                    )}
            </div>
            {footer && <div className="border-t border-line px-4 py-2.5 text-small">{footer}</div>}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
