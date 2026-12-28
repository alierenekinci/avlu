'use client'
import { useSyncExternalStore } from 'react'
import { cn } from '../lib/cn.ts'

const names: Record<string, [mac: string, other: string]> = {
  mod: ['⌘', 'Ctrl'], shift: ['⇧', 'Shift'], alt: ['⌥', 'Alt'], enter: ['↵', 'Enter'], esc: ['Esc', 'Esc'],
}
const never = () => () => {}

/** Klavye kısayolu ipucu: `<Kbd keys="mod+k" />`. Mac'te ⌘, diğerlerinde Ctrl yazar; dokunmatikte görünmez. */
export function Kbd({ keys, className }: { keys: string; className?: string }) {
  const mac = useSyncExternalStore(never, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false)
  return (
    <kbd className={cn('font-sans text-caption whitespace-nowrap text-ink-2 pointer-coarse:hidden', className)}>
      {keys.split('+').map((k) => names[k.toLowerCase()]?.[mac ? 0 : 1] ?? k.toLocaleUpperCase('en')).join(' ')}
    </kbd>
  )
}
