'use client'
import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Input } from './field.tsx'

/** Parola alanı. Yapıştırmayı ve tarayıcının parola yöneticisini engelleme; yeni parolada `autoComplete="new-password"`. */
export function PasswordInput({ className, autoComplete = 'current-password', ...props }: Omit<ComponentProps<typeof Input>, 'type'>) {
  const t = useLabels()
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye
  return (
    <div className="relative">
      <Input type={shown ? 'text' : 'password'} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} className={cn('pr-12', className)} {...props} />
      <button type="button" aria-label={shown ? t.hidePassword : t.showPassword} onClick={() => setShown(!shown)} className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-field text-ink-2 hover:text-ink">
        <Icon className="size-4.5" aria-hidden />
      </button>
    </div>
  )
}

/** 0-4. Uzunluğa ve çeşitliliğe bakar; art arda ve tekrar eden karakterler sayılmaz. Asıl denetim sunucuda yapılır. */
export function passwordScore(password: string): 0 | 1 | 2 | 3 | 4 {
  const chars = [...password]
  const plain = chars.filter((c, i) => {
    const step = c.codePointAt(0)! - (chars[i - 1]?.codePointAt(0) ?? -9)
    return Math.abs(step) > 1
  }).length
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((r) => r.test(password)).length
  if (chars.length < 8 || plain < 5) return 0
  const points = (plain >= 8 ? 1 : 0) + (plain >= 12 ? 1 : 0) + (plain >= 16 ? 1 : 0) + (kinds >= 3 ? 1 : 0)
  return Math.min(4, points) as 0 | 1 | 2 | 3 | 4
}

/** Yeni parola alanının altında. Yalnız yazmaya başlayınca görünür. */
export function PasswordStrength({ value, className }: { value: string; className?: string }) {
  const t = useLabels()
  if (!value) return null
  const score = passwordScore(value)
  const fill = score < 2 ? 'bg-danger' : score === 2 ? 'bg-warn-fill' : 'bg-ok'
  return (
    <div className={className}>
      <span className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4].map((n) => <span key={n} className={cn('h-1 flex-1 rounded-full transition-colors', n <= Math.max(1, score) ? fill : 'bg-line')} />)}
      </span>
      <p role="status" className="mt-1.5 text-caption text-ink-2">{t.passwordStrength}: <span className="font-medium text-ink">{t.strengths[score]}</span></p>
    </div>
  )
}
