'use client'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { Button } from '../primitives/button.tsx'
import { Sheet } from './sheet.tsx'

/**
 * Süzgeçler: geniş ekranda (1024 px+) yerinde durur, dar ekranda tam ekran açılır.
 * Açan düğmeyi arama alanının yanına sen koyarsın; `open` durumu sende kalır.
 */
export function FilterPanel({ title, open, onOpenChange, resultLabel, clearLabel, onClear, children, className }: {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** "24 lensi göster": sonucu düğmenin üstünde söyler */
  resultLabel: ReactNode
  clearLabel: string
  onClear: () => void
  children: ReactNode
  className?: string
}) {
  const body = <div className="space-y-6">{children}</div>
  return (
    <>
      <section aria-label={title} className={cn('max-lg:hidden', className)}>{body}</section>
      <Sheet
        side="full"
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        footer={
          <>
            <Button variant="outline" onClick={onClear}>{clearLabel}</Button>
            <Button className="flex-1" onClick={() => onOpenChange(false)}>{resultLabel}</Button>
          </>
        }
      >
        <div className="px-2 pt-2">{body}</div>
      </Sheet>
    </>
  )
}
