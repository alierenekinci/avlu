'use client'
import { Component, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'

/** Yükleniyor iskeleti; 300 ms'den kısa beklemede görünmez, yerini tutar. Gelecek içeriğin satır sayısını ve yüksekliğini ver ki sayfa zıplamasın. */
export function Skeleton({ rows = 3, rowClassName = 'h-14', className }: { rows?: number; rowClassName?: string; className?: string }) {
  const t = useLabels()
  return (
    <div role="status" aria-label={t.loading} className={cn('avlu-late space-y-3', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={cn('animate-pulse rounded-field bg-sunken motion-reduce:animate-none', rowClassName)} />
      ))}
    </div>
  )
}

/** Boş ekran: ne olacağını ve ilk adımı söyler. */
export function EmptyState({ title, children, action, icon, className }: {
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-14 text-center', className)}>
      {icon && <span className="mb-4 text-ink-2 [&_svg]:size-7" aria-hidden>{icon}</span>}
      <p className="text-lead font-semibold">{title}</p>
      {children && <div className="mt-1.5 max-w-sm text-body text-ink-2">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Hata: ne olduğunu ve ne yapılacağını söyler. */
export function ErrorState({ title, children, onRetry, className }: {
  title?: ReactNode
  children?: ReactNode
  onRetry?: () => void
  className?: string
}) {
  const t = useLabels()
  return (
    <div role="alert" className={cn('flex flex-wrap items-center justify-between gap-4 rounded-panel bg-danger-soft p-panel', className)}>
      <div className="min-w-0">
        <p className="text-body font-semibold text-danger">{title ?? t.errorTitle}</p>
        {children && <div className="text-small text-ink">{children}</div>}
      </div>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{t.retry}</Button>}
    </div>
  )
}

const bar = 'animate-pulse rounded-field bg-sunken motion-reduce:animate-none'

/**
 * Sayfa ilk açılırken gelecek ekranın iskeleti. Başlığı biliyorsan yaz: başlık yerinde durur, yalnız içerik beklenir.
 * `kind` gelecek içeriğe uymalı; liste gelecekken kart iskeleti gösterme.
 */
export function PageSkeleton({ title, kind = 'list', rows = 6, className }: {
  title?: ReactNode
  kind?: 'list' | 'table' | 'cards' | 'form' | 'detail'
  rows?: number
  className?: string
}) {
  const t = useLabels()
  const line = (className: string, key?: number) => <div key={key} className={cn(bar, className)} />
  return (
    <div className={cn('space-y-5', className)}>
      <div className="flex min-h-control items-center justify-between gap-6">
        {title ? <h1 className="text-title-3 font-semibold">{title}</h1> : line('avlu-late h-7 w-52 max-w-full')}
      </div>
      <div role="status" aria-label={t.loading} className="avlu-late">
        {kind === 'list' && <div className="divide-y divide-line border-y border-line">{Array.from({ length: rows }, (_, i) => <div key={i} className="flex h-14 items-center gap-3">{line('size-7 rounded-full')}{line('h-4 w-2/5')}{line('ml-auto h-4 w-16')}</div>)}</div>}
        {kind === 'table' && <div className="overflow-hidden rounded-panel border border-line bg-surface">{Array.from({ length: rows + 1 }, (_, i) => <div key={i} className="flex h-12 items-center gap-6 border-b border-line px-panel last:border-0">{line('h-4 w-1/5')}{line('h-4 w-1/4')}{line('ml-auto h-4 w-1/6')}</div>)}</div>}
        {kind === 'cards' && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: rows }, (_, i) => line('h-36 rounded-panel', i))}</div>}
        {kind === 'form' && <div className="max-w-lg space-y-6">{Array.from({ length: rows }, (_, i) => <div key={i} className="space-y-2">{line('h-4 w-28')}{line('h-control w-full')}</div>)}</div>}
        {kind === 'detail' && <div className="space-y-4">{line('h-24 w-full rounded-panel')}{Array.from({ length: rows }, (_, i) => line(`h-4 ${i % 3 === 2 ? 'w-3/5' : 'w-full'}`, i))}</div>}
      </div>
    </div>
  )
}

class Boundary extends Component<{ children: ReactNode; fallback: (retry: () => void) => ReactNode; onError?: (error: unknown) => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) { this.props.onError?.(error) }
  render() { return this.state.failed ? this.props.fallback(() => this.setState({ failed: false })) : this.props.children }
}

/** Bir bölüm çizilirken hata verirse yalnız o bölüm hata gösterir, ekranın geri kalanı çalışır. Panel, grafik ve ayar bölümlerini sar. */
export function ErrorBoundary({ children, title, onError }: { children: ReactNode; title?: ReactNode; onError?: (error: unknown) => void }) {
  return <Boundary onError={onError} fallback={(retry) => <ErrorState title={title} onRetry={retry} />}>{children}</Boundary>
}
