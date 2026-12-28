'use client'
import { X } from 'lucide-react'
import { useEffect, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useLabels } from '../lib/provider.tsx'
import { useMedia } from '../lib/use-media.ts'
import { Button } from '../primitives/button.tsx'
import { Tooltip } from '../primitives/popover.tsx'
import { Sheet } from './sheet.tsx'

const MIN = 320
const DEFAULT = 352
/** Panel büyüyünce asıl içeriğe ve menüye kalan en az yer */
const REST = 768
const maxWidth = () => Math.max(MIN, Math.min(720, window.innerWidth - REST))
const clamp = (n: number) => Math.round(Math.min(maxWidth(), Math.max(MIN, n)))

function useWidth(name: string | undefined) {
  const key = name && `avlu:panel:${name}`
  const [width, setWidth] = useState(DEFAULT)
  useEffect(() => {
    if (!key) return
    try { setWidth(clamp(Number(localStorage.getItem(key)) || DEFAULT)) } catch { /* depolama kapalı olabilir */ }
  }, [key])
  const save = (n: number) => { try { if (key) localStorage.setItem(key, String(n)) } catch { /* depolama kapalı olabilir */ } }
  return { width, setWidth, save }
}

/** Sürüklenir; klavyede oklar, Home ve End; çift tıklama ya da Enter ilk genişliğe döner. Bırakınca kaydedilir. */
function ResizeHandle({ width, setWidth, save }: ReturnType<typeof useWidth>) {
  const t = useLabels()
  const set = (n: number) => { const w = clamp(n); setWidth(w); save(w) }
  const onKeyDown = (e: KeyboardEvent) => {
    const next = { ArrowLeft: width + 16, ArrowRight: width - 16, Home: MIN, End: maxWidth(), Enter: DEFAULT }[e.key]
    if (next === undefined) return
    e.preventDefault()
    set(next)
  }
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    const handle = e.currentTarget
    const right = handle.parentElement!.getBoundingClientRect().right
    let last = width
    const move = (m: globalThis.PointerEvent) => { last = clamp(right - m.clientX); setWidth(last) }
    const end = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('lostpointercapture', end); save(last) }
    handle.setPointerCapture(e.pointerId)
    handle.addEventListener('pointermove', move)
    handle.addEventListener('lostpointercapture', end)
  }
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={t.resizePanel}
      aria-valuenow={width}
      aria-valuemin={MIN}
      aria-valuemax={720}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={drag}
      onDoubleClick={() => set(DEFAULT)}
      className="group absolute inset-y-0 -left-1.5 z-10 w-3 cursor-col-resize touch-none"
    >
      <span className="mx-auto block h-full w-0.5 group-hover:bg-line-strong group-active:bg-accent" aria-hidden />
    </div>
  )
}

/**
 * Seçilen kaydın ayrıntısı. Geniş ekranda (1280 px+) içeriğin yanında durur ve sayfa kullanılmaya devam eder;
 * daha dar ekranda sağdan açılan panel olur. AppShell'in `panel` alanına verilir.
 */
export function SidePanel({ open, onOpenChange, title, resizeKey, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** Verilirse geniş ekranda kenarından sürüklenir ve genişliği bu adla hatırlanır: "siparis" */
  resizeKey?: string
  children: ReactNode
}) {
  const t = useLabels()
  const wide = useMedia('(min-width: 80rem)')
  const size = useWidth(resizeKey)
  if (!wide) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} side="right" title={title}>
        <div className="px-2">{children}</div>
      </Sheet>
    )
  }
  if (!open) return null
  return (
    <aside className="sticky top-0 flex h-dvh shrink-0 flex-col border-l border-line bg-surface" style={{ width: size.width, maxWidth: `calc(100vw - ${REST}px)` }}>
      {resizeKey && <ResizeHandle {...size} />}
      <div className="flex min-h-14 items-center justify-between gap-3 py-2 pr-2 pl-5">
        <h2 className="min-w-0 truncate text-body font-semibold">{title}</h2>
        <Tooltip content={t.closePanel} side="left">
          <Button variant="plain" size="icon-sm" aria-label={t.closePanel} onClick={() => onOpenChange(false)}><X aria-hidden /></Button>
        </Tooltip>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">{children}</div>
    </aside>
  )
}
