'use client'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button, type ButtonProps } from './button.tsx'

/**
 * Geri alınamaz iş için basılı tutulan düğme: yanlışlıkla dokununca bir şey olmaz. Enter ya da boşluk da basılı tutulur.
 * Ekran okuyucu basılı tutamaz; onun için iki ayrı basış ister.
 */
export function HoldButton({ onConfirm, duration = 1000, variant = 'danger', children, className, ...props }: Omit<ButtonProps, 'onClick' | 'render' | 'loading'> & {
  onConfirm: () => void
  duration?: number
  children: ReactNode
}) {
  const t = useLabels()
  const hint = useId()
  const [holding, setHolding] = useState(false)
  const [armed, setArmed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const start = () => {
    setHolding(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setHolding(false); onConfirm() }, duration)
  }
  const stop = () => { setHolding(false); clearTimeout(timer.current) }
  const key = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' '
  const click = (e: MouseEvent) => {
    // Fare ve dokunuşun süresini pointer olayları sayar. Yardımcı teknoloji onları göndermez, click'in detail değeri 0 olur.
    if (e.detail > 0) return
    if (armed) { onConfirm(); return }
    setArmed(true)
    setTimeout(() => setArmed(false), 5000)
  }
  return (
    <Button
      variant={variant}
      aria-describedby={hint}
      className={cn('relative touch-none overflow-hidden', className)}
      onPointerDown={(e) => { if (e.button === 0) start() }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (!key(e)) return; e.preventDefault(); if (!e.repeat) start() }}
      onKeyUp={(e) => { if (key(e)) { e.preventDefault(); stop() } }}
      onBlur={stop}
      onClick={click}
      {...props}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-ink/30"
        style={{ scale: holding ? '1 1' : '0 1', transition: holding ? `scale ${duration}ms linear` : 'scale 120ms' }}
      />
      <span className="relative">{children}</span>
      <span id={hint} role="status" className="relative text-caption font-normal opacity-90">({armed ? t.pressAgain : t.holdToConfirm})</span>
    </Button>
  )
}
