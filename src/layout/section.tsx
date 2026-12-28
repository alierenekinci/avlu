import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

const width = { read: 'max-w-read', page: 'max-w-page', wide: 'max-w-wide', full: 'max-w-none' }

/**
 * Tanıtım sayfasının ritmi: her bölüm aynı dikey boşluğu ve kenar payını kullanır.
 * `theme="dark"` bölümü gece sahnesine çevirir; içindeki bütün renkler uyum sağlar.
 */
export function Section({ size = 'page', tone = 'ground', theme, blend, className, innerClassName, children, ...props }: ComponentProps<'section'> & {
  size?: keyof typeof width
  tone?: 'ground' | 'sunken' | 'surface'
  theme?: 'dark' | 'light'
  /** Zemin üstte ve altta sayfaya yumuşak karışır; keskin renk çizgisi istemediğin yerde */
  blend?: boolean
  innerClassName?: string
}) {
  return (
    <section
      data-theme={theme}
      className={cn('overflow-x-clip px-gutter py-section', tone === 'sunken' && 'bg-sunken', tone === 'surface' && 'bg-surface', tone === 'ground' && theme && 'bg-ground', blend && 'avlu-blend', className)}
      {...props}
    >
      <div className={cn('mx-auto w-full', width[size], innerClassName)}>{children}</div>
    </section>
  )
}

/** Bölüm başlığı. Üstüne küçük etiket koyma; başlık kendisi konuyu söylesin. */
export function SectionHeading({ title, lead, align = 'start', as: As = 'h2', className, children }: {
  title: ReactNode
  lead?: ReactNode
  align?: 'start' | 'center'
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn('mb-heading max-w-[46rem]', align === 'center' && 'mx-auto text-center', className)}>
      <As className="text-title-1 font-semibold">{title}</As>
      {lead && <p className="mt-5 max-w-[36em] text-lead text-ink-2 [.text-center>&]:mx-auto">{lead}</p>}
      {children && <div className="mt-7">{children}</div>}
    </div>
  )
}
