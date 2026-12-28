'use client'
import { ChevronDown } from 'lucide-react'
import { useEffect, useState, type ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'

/** Yazı sayfası: yardım, blog, sözleşme. İçine düz HTML koy (`h2`, `p`, `ul`, `table`); ölçüyü ve boşluğu bu verir. */
export function Prose({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('avlu-prose', className)} {...props} />
}

/** Uzun yazının içindekileri. Okunan bölüm işaretlenir. Üçten az başlıkta kullanma; telefonda yazının üstünde kapalı durur. */
export function TableOfContents({ items, className }: { items: { id: string; label: string }[]; className?: string }) {
  const t = useLabels()
  const [current, setCurrent] = useState(items[0]?.id)
  const ids = items.map((i) => i.id).join(' ')
  useEffect(() => {
    const headings = ids.split(' ').map((id) => document.getElementById(id)).filter((e) => e !== null)
    const update = () => {
      const line = window.innerHeight * 0.3
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      setCurrent((atEnd ? headings.at(-1) : headings.findLast((h) => h.getBoundingClientRect().top <= line))?.id ?? headings[0]?.id)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [ids])
  const list = (
    <ul className="border-l border-line text-small">
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} aria-current={current === i.id ? 'location' : undefined} className="-ml-px block border-l border-transparent py-1 pl-4 text-ink-2 hover:text-ink aria-[current=location]:border-accent aria-[current=location]:font-medium aria-[current=location]:text-ink pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center">{i.label}</a>
        </li>
      ))}
    </ul>
  )
  return (
    <nav aria-label={t.contents} className={className}>
      <details className="group rounded-panel bg-sunken px-panel lg:hidden"><summary className="flex min-h-12 cursor-pointer items-center justify-between text-small font-medium">{t.contents}<ChevronDown className="size-4 text-ink-2 transition-transform duration-base group-open:rotate-180" aria-hidden /></summary><div className="pb-4">{list}</div></details>
      <div className="max-lg:hidden"><p className="mb-2 text-small font-semibold">{t.contents}</p>{list}</div>
    </nav>
  )
}
