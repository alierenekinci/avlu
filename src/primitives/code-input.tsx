'use client'
import { OTPField } from '@base-ui/react/otp-field'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { controlClass } from './field.tsx'

/**
 * Tek kullanımlık kod. `Field` içinde kullan; hata mesajı oraya yazılır, girilen kod silinmez.
 * Yapıştırılan ya da telefonun önerdiği kod kutulara dağılır.
 */
export function CodeInput({ length = 6, value, onValueChange, onComplete, disabled, name, className }: {
  length?: number
  value?: string
  onValueChange?: (value: string) => void
  /** Son hane girilince. Ayrıca "Doğrula" düğmesi koyma, kod burada gönderilsin. */
  onComplete?: (value: string) => void
  disabled?: boolean
  name?: string
  className?: string
}) {
  const t = useLabels()
  return (
    <OTPField.Root
      length={length}
      value={value}
      onValueChange={(v) => onValueChange?.(v)}
      onValueComplete={(v) => onComplete?.(v)}
      disabled={disabled}
      name={name}
      className={cn('flex max-w-full gap-2', className)}
    >
      {Array.from({ length }, (_, i) => (
        <OTPField.Input key={i} aria-label={i === 0 ? undefined : t.digit(i + 1, length)} className={cn(controlClass, 'h-12 max-w-11 min-w-0 flex-1 px-0 text-center font-semibold tabular-nums')} />
      ))}
    </OTPField.Root>
  )
}
