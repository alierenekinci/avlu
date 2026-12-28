'use client'
import { Popover as Base } from '@base-ui/react/popover'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { popupClass } from './popup.ts'

type Side = 'top' | 'bottom' | 'left' | 'right'
type Align = 'start' | 'center' | 'end'

export function Popover({ trigger, title, children, side = 'bottom', align = 'center', open, onOpenChange, className }: {
  trigger: ReactElement
  title?: ReactNode
  children: ReactNode
  side?: Side
  align?: Align
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}) {
  return (
    <Base.Root open={open} onOpenChange={(o) => onOpenChange?.(o)}>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={8} collisionPadding={12} className="z-50">
          <Base.Popup data-avlu="" className={cn(popupClass, 'w-80 max-w-(--available-width) p-4 text-small', className)}>
            {title && <Base.Title className="mb-1.5 text-body font-semibold">{title}</Base.Title>}
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

/**
 * Simge düğmesinin adı gibi kısa ek bilgi. Dokunmatikte görünmez: önemli bilgiyi buraya koyma,
 * tetikleyiciye ayrıca `aria-label` ver. Açıklama gerekiyorsa `Term` kullan.
 */
export function Tooltip({ content, children, side = 'top', delay = 350 }: { content: ReactNode; children: ReactElement; side?: Side; delay?: number }) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} delay={delay} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={8} collisionPadding={8} className="z-50">
          <BaseTooltip.Popup
            data-avlu=""
            className="max-w-64 origin-(--transform-origin) rounded-lg bg-ink px-2.5 py-1.5 text-caption text-ground transition-opacity duration-fast data-ending-style:opacity-0 data-starting-style:opacity-0"
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

/** Metin içinde açıklaması olan terim. Fareyle üzerine gelince, dokununca ve klavyeyle açılır. */
export function Term({ children, definition, className }: { children: ReactNode; definition: ReactNode; className?: string }) {
  return (
    <Base.Root>
      <Base.Trigger
        openOnHover
        delay={200}
        className={cn('avlu-hit -my-1 cursor-help rounded-sm py-1 underline decoration-ink-2 decoration-dotted underline-offset-[0.25em]', className)}
      >
        {children}
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner sideOffset={6} align="start" collisionPadding={12} className="z-50">
          <Base.Popup data-avlu="" className={cn(popupClass, 'max-w-72 px-3.5 py-2.5 text-small font-normal')}>
            <Base.Description render={<div />}>{definition}</Base.Description>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
