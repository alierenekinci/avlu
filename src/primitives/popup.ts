import { cn } from '../lib/cn.ts'

/** Açılan bütün yüzeyler (menü, seçim, balon) aynı görünür ve düğmenin durduğu yerden büyür. */
export const popupClass = cn(
  'origin-(--transform-origin) rounded-[0.875rem] bg-surface p-1.5 text-ink shadow-float outline-1 outline-line',
  'transition-[scale,opacity] duration-150 ease-avlu data-ending-style:scale-97 data-ending-style:duration-100 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0',
)

export const itemClass = cn(
  'relative flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-3 py-1.5 text-small outline-none select-none pointer-coarse:min-h-11',
  'data-highlighted:bg-sunken data-disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
)
