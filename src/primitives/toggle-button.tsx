'use client'
import { Check, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { Button, type ButtonProps } from './button.tsx'

/** Kaydet, listeye ekle, takip et: basılı kalan düğme. Adı değişmez; durumu `aria-pressed` söyler. */
export function ToggleButton({ pressed, onPressedChange, children, pressedLabel, label, className, ...props }: Omit<ButtonProps, 'variant' | 'onClick' | 'render'> & {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  /** Basılıyken görünen metin: "Listemde" */
  pressedLabel?: ReactNode
  /** Ekran okuyucu adı; görünen metni içermeli: "Listeme ekle: XF 35mm" */
  label?: string
}) {
  const Icon = pressed ? Check : Plus
  return (
    <Button
      variant={pressed ? 'solid' : 'outline'}
      aria-pressed={pressed}
      aria-label={label}
      onClick={() => onPressedChange(!pressed)}
      className={cn(!pressed && 'border-line hover:border-line-strong', className)}
      {...props}
    >
      <Icon aria-hidden />
      {pressed ? (pressedLabel ?? children) : children}
    </Button>
  )
}
