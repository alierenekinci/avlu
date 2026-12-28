'use client'
import { Popover as Base } from '@base-ui/react/popover'
import { ChevronsUpDown } from 'lucide-react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useLabels } from '../lib/provider.tsx'
import { Avatar } from '../primitives/avatar.tsx'
import { popupClass } from '../primitives/popup.ts'

export interface AccountLink {
  label: string
  icon?: ReactNode
  href?: string
  /** Next.js: `render={<Link href="…" />}` */
  render?: ReactElement<{ className?: string; onClick?: () => void; children?: ReactNode }>
  onSelect?: () => void
}

/**
 * Hesap satırı ve menüsü; `AppShell` içinde `footer` alanına konur. Kim olduğu, planı ve ne kadar kullandığı tek yerde.
 * "Çıkış yap" son öğedir ve onay istemez.
 */
export function AccountMenu({ name, detail, email, image, narrow, usage, items }: {
  name: string
  /** Adın altında: plan ya da ekip adı */
  detail?: string
  email?: string
  image?: string | null
  /** Daraltılmış menüde yalnız avatar */
  narrow?: boolean
  /** `<Meter />`: planın sınırı varsa */
  usage?: ReactNode
  items: AccountLink[]
}) {
  const t = useLabels()
  const [open, setOpen] = useState(false)
  const row = 'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-small hover:bg-sunken focus-visible:-outline-offset-2 pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-2'
  return (
    <Base.Root open={open} onOpenChange={(o) => setOpen(o)}>
      <Base.Trigger
        aria-label={narrow ? `${t.account}: ${name}` : undefined}
        className={cn('flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-field px-2 text-left transition-colors hover:bg-sunken data-popup-open:bg-sunken', narrow && 'justify-center px-0')}
      >
        <Avatar name={name} src={image} size="sm" />
        {!narrow && (
          <>
            <span className="min-w-0 flex-1"><span className="block truncate text-small font-medium">{name}</span>{detail && <span className="block truncate text-caption text-ink-2">{detail}</span>}</span>
            <ChevronsUpDown className="size-4 shrink-0 text-ink-2" aria-hidden />
          </>
        )}
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner side="top" align="start" sideOffset={6} collisionPadding={12} className="z-50 outline-none">
          <Base.Popup data-avlu="" className={cn(popupClass, 'max-h-(--available-height) w-68 max-w-(--available-width) overflow-y-auto')}>
            <div className="px-3 pt-2 pb-3">
              <Base.Title className="truncate text-small font-semibold">{name}</Base.Title>
              {(email ?? detail) && <p className="truncate text-caption text-ink-2">{email ?? detail}</p>}
              {usage && <div className="mt-3">{usage}</div>}
            </div>
            <ul className="border-t border-line pt-1.5">
              {items.map((i) => {
                const props = { className: row, onClick: () => { setOpen(false); i.onSelect?.() }, children: <>{i.icon}<span className="min-w-0 truncate">{i.label}</span></> }
                return <li key={i.label}>{i.render ? <i.render.type {...i.render.props} {...props} /> : i.href ? <a href={i.href} {...props} /> : <button type="button" {...props} />}</li>
              })}
            </ul>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
