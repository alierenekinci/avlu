'use client'
import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

/** Listeyi süzen arama. Esc ve çarpı temizler. Sunucuda aranıyorsa `delay={250}` ver. */
export function SearchField({ label, value, onValueChange, delay = 0, placeholder = label, status, className }: {
  label: string
  value: string
  onValueChange: (value: string) => void
  /** Yazma durduktan kaç ms sonra bildirilsin */
  delay?: number
  placeholder?: string
  /** Yanındaki sonuç sayısı; değişince ekran okuyucuya söylenir */
  status?: ReactNode
  className?: string
}) {
  const t = useLabels()
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [draft, setDraft] = useState(value)
  const [seen, setSeen] = useState(value)
  const [sent, setSent] = useState(value)
  // Değer dışarıdan değişti (süzgeçler temizlendi gibi). Kendi gönderdiğimiz geri gelince yazılanı ezme.
  if (value !== seen) {
    setSeen(value)
    if (value !== sent) { setSent(value); setDraft(value) }
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  const send = (v: string, wait: number) => {
    clearTimeout(timer.current)
    setDraft(v)
    const go = () => { setSent(v); onValueChange(v) }
    if (wait) timer.current = setTimeout(go, wait)
    else go()
  }
  return (
    <div className={cn('flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2', className)}>
      <div className="relative w-full sm:max-w-72">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
        <input
          ref={input}
          type="search"
          aria-label={label}
          placeholder={placeholder}
          value={draft}
          onChange={(e) => send(e.target.value, delay)}
          onKeyDown={(e) => {
            if (e.key !== 'Escape' || !draft) return
            e.preventDefault()
            e.stopPropagation() // içinde bulunduğu pencere kapanmasın, önce arama temizlensin
            send('', 0)
          }}
          className="h-control w-full rounded-field bg-sunken pr-10 pl-9 text-small text-ink placeholder:text-ink-2 pointer-coarse:text-[1rem] [&::-webkit-search-cancel-button]:hidden"
        />
        {draft && (
          <button type="button" aria-label={t.clearSearch} onClick={() => { send('', 0); input.current?.focus() }} className="absolute inset-y-0 right-0 grid w-9 cursor-pointer place-items-center rounded-field text-ink-2 hover:text-ink">
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
      {status != null && <span className="text-caption text-ink-2 tabular-nums" aria-live="polite">{status}</span>}
    </div>
  )
}
