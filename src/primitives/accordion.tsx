'use client'
import { Accordion as Base } from '@base-ui/react/accordion'
import { Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

export interface AccordionEntry {
  id: string
  title: ReactNode
  content: ReactNode
}

/** Kapalı içerik sayfada bulunur: tarayıcının "sayfada bul" araması onu açar. */
export function Accordion({ items, defaultOpen, multiple = true, className }: {
  items: AccordionEntry[]
  defaultOpen?: string[]
  multiple?: boolean
  className?: string
}) {
  return (
    <Base.Root data-avlu="" multiple={multiple} defaultValue={defaultOpen} hiddenUntilFound className={cn('border-t border-line', className)}>
      {items.map((i) => (
        <Base.Item key={i.id} value={i.id} className="border-b border-line">
          <Base.Header>
            <Base.Trigger className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-6 py-4 text-left text-lead font-medium text-ink">
              {i.title}
              <Plus className="size-5 shrink-0 text-ink-2 transition-transform duration-move ease-avlu group-data-panel-open:rotate-45" aria-hidden />
            </Base.Trigger>
          </Base.Header>
          <Base.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-move ease-avlu data-ending-style:h-0 data-starting-style:h-0">
            <div className="max-w-read pb-6 text-body text-ink-2">{i.content}</div>
          </Base.Panel>
        </Base.Item>
      ))}
    </Base.Root>
  )
}
