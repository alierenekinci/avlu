'use client'
import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLabels } from '../lib/provider.tsx'
import { Button, type ButtonProps } from './button.tsx'
import { useToast } from './toast.tsx'

/** Kopyalar ve sonucu kendi üstünde gösterir; ayrıca bildirim çıkmaz. Kopyalanamazsa bildirimle söyler. */
export function CopyButton({ value, label, children, variant = 'plain', size, className }: {
  value: string | (() => string)
  /** Yalnız simge varken adı: "Sipariş numarasını kopyala" */
  label?: string
  /** Görünen metin. Verilmezse yalnız simge */
  children?: ReactNode
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  className?: string
}) {
  const t = useLabels()
  const toast = useToast()
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof value === 'function' ? value() : value)
      setDone(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setDone(false), 1500)
    } catch {
      toast({ title: t.copyFailed, tone: 'danger' })
    }
  }
  return (
    <>
      <Button variant={variant} size={size ?? (children ? 'sm' : 'icon-sm')} className={className} aria-label={children ? undefined : (label ?? t.copy)} onClick={() => void copy()}>
        {done ? <Check className="text-ok" aria-hidden /> : <Copy aria-hidden />}
        {children}
      </Button>
      <span role="status" className="sr-only">{done ? t.copied : ''}</span>
    </>
  )
}
