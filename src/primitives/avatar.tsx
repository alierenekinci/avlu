'use client'
import { Avatar as Base } from '@base-ui/react/avatar'
import { UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLocale } from '../lib/provider.tsx'
import { initials } from '../lib/text.ts'

const sizes = { sm: 'size-7 text-caption', md: 'size-9 text-caption', lg: 'size-14 text-body' }

/** Kişi ya da kurum: fotoğraf, yoksa baş harfler, ad da yoksa simge. Yanında adı yazmıyorsa `label` ver. */
export function Avatar({ name, src, size = 'md', label, className }: {
  name?: string
  src?: string | null
  size?: keyof typeof sizes
  /** Yanında ad yoksa ekran okuyucuya söylenir */
  label?: string
  className?: string
}) {
  const locale = useLocale()
  const letters = name ? initials(name, locale) : ''
  return (
    <Base.Root role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent-soft font-semibold text-accent select-none', sizes[size], className)}>
      {src && <Base.Image src={src} alt="" className="size-full object-cover" />}
      <Base.Fallback delay={src ? 400 : undefined}>{letters || <UserRound className="size-[1.4em]" />}</Base.Fallback>
    </Base.Root>
  )
}

/** Üst üste kişiler. Sığmayanlar sayıyla yazılır; adların tamamı `label` içinde söylenir. */
export function AvatarStack({ people, max = 4, size = 'sm', label, className }: {
  people: { name: string; src?: string | null }[]
  max?: number
  size?: keyof typeof sizes
  /** "Ayşe, Mert ve 3 kişi daha" */
  label: string
  className?: string
}) {
  const shown = people.length > max ? people.slice(0, max - 1) : people
  const rest = people.length - shown.length
  return (
    <span role="img" aria-label={label} className={cn('inline-flex -space-x-1.5 *:ring-2 *:ring-surface', className)}>
      {shown.map((p, i) => <Avatar key={i} name={p.name} src={p.src} size={size} />)}
      {rest > 0 && <span aria-hidden className={cn('inline-grid shrink-0 place-items-center rounded-full bg-sunken font-semibold text-ink-2 tabular-nums', sizes[size])}>+{rest}</span>}
    </span>
  )
}

const tiles = {
  sm: 'size-7 rounded-lg [&_svg]:size-4',
  md: 'size-10 rounded-field [&_svg]:size-5',
  lg: 'size-14 rounded-popup [&_svg]:size-6',
}

/** Simge kutusu: kayıt türü, kurulum adımı. Üç boy vardır; başka boy verme. Üç eşit özellik kartını bununla süsleme. */
export function IconTile({ children, size = 'md', tone = 'neutral', className }: {
  children: ReactNode
  size?: keyof typeof tiles
  tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'danger'
  className?: string
}) {
  const color = { neutral: 'bg-sunken text-ink-2', accent: 'bg-accent-soft text-accent', ok: 'bg-ok-soft text-ok', warn: 'bg-warn-soft text-warn', danger: 'bg-danger-soft text-danger' }[tone]
  return <span aria-hidden className={cn('inline-grid shrink-0 place-items-center', tiles[size], color, className)}>{children}</span>
}
