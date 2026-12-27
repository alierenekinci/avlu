import { cn } from '../lib/cn.ts'

/** Satır içi küçük eğilim çizgisi. Yanına en düşük ve en yüksek değeri yaz; tek başına sayı okunmaz. */
export function Sparkline({ values, label, className }: { values: number[]; label?: string; className?: string }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const points = values
    .map((v, i) => `${((i / (values.length - 1)) * 120).toFixed(1)},${(max === min ? 13 : 23 - ((v - min) / (max - min)) * 20).toFixed(1)}`)
    .join(' ')
  return (
    <svg viewBox="0 0 120 26" className={cn('h-6.5 w-30 shrink-0 text-accent', className)} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}
