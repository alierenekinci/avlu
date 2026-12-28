'use client'
import { Moon, Sun } from 'lucide-react'
import { useAppearance } from '../lib/appearance.ts'
import { useLabels } from '../lib/provider.tsx'
import { Button, type ButtonProps } from './button.tsx'

/** Açık ve koyu tema arasında geçer, seçimi hatırlar. "Sistem" seçeneği ayar ekranında durur: `useAppearance`. */
export function ThemeButton({ size = 'icon-sm', className }: { size?: Extract<ButtonProps['size'], 'icon' | 'icon-sm'>; className?: string }) {
  const t = useLabels()
  const { resolvedTheme, setAppearance } = useAppearance()
  const dark = resolvedTheme === 'dark'
  return (
    <Button variant="plain" size={size} className={className} aria-label={dark ? t.switchToLight : t.switchToDark} onClick={() => setAppearance({ theme: dark ? 'light' : 'dark' })}>
      {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  )
}
