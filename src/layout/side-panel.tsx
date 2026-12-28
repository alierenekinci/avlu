'use client'
import { X } from 'lucide-react'
import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useLabels } from '../lib/provider.tsx'
import { useStored } from '../lib/stored.ts'
import { useMedia } from '../lib/use-media.ts'
import { Button } from '../primitives/button.tsx'
import { Tooltip } from '../primitives/popover.tsx'
import { Sheet } from './sheet.tsx'
import { useShellPanel } from './shell-context.ts'

const MIN = 320
const DEFAULT = 352
/** Asıl içeriğe en az 520 px, ayrıca menüye yer kalır: 1536 px altında panel açıkken menü 68 px şerittir. */
const rest = () => 520 + (window.innerWidth < 1536 ? 68 : 248)
const maxWidth = () => Math.max(MIN, Math.min(720, window.innerWidth - rest()))
const clamp = (n: number) => Math.round(Math.min(maxWidth(), Math.max(MIN, n)))

function useWidth(name: string | undefined) {
  const [saved, save] = useStored(`avlu:panel:${name ?? ''}`, DEFAULT)
  const [dragged, setWidth] = useState<number | null>(null)
  return { width: dragged ?? (name ? saved : DEFAULT), setWidth, save }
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
 * Seçilen kaydın ayrıntısı. AppShell'in `panel` alanına verilir: 1024 px'ten itibaren içeriğin yanında durur ve sayfa
 * kullanılmaya devam eder, menü şeride iner. Daha dar ekranda sağdan açılan panel olur.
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
  const large = useMedia('(min-width: 64rem)')
  const wide = useMedia('(min-width: 80rem)')
  const size = useWidth(resizeKey)
  const inShell = useShellPanel(open && large)
  if (!(inShell ? large : wide)) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} side="right" title={title}>
        <div className="px-2">{children}</div>
      </Sheet>
    )
  }
  if (!open) return null
  return (
    <aside className="sticky top-0 flex h-dvh shrink-0 flex-col border-l border-line bg-surface print:hidden" style={{ width: `max(${MIN}px, min(${size.width}px, 100vw - 36.75rem))` }}>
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
