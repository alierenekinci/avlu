'use client'
import { Button, Dialog, useStored } from 'avlu-kit'
import type { ReactNode } from 'react'

export interface WhatsNewProps {
  /** Sürüm. Her sürümde bir kez açılır */
  version: string
  title: string
  items: { title: ReactNode; text: ReactNode; visual?: ReactNode }[]
  /** Hesap bu sürümden sonra açıldıysa false: yeni üyeye "yenilik" gösterilmez */
  enabled?: boolean
  /** "Anladım" gibi tek düğme */
  action: string
}

/** Sürüm başına bir kez açılan yenilik penceresi. Yalnız kullanıcının işini değiştiren en çok 3 madde. */
export function WhatsNew({ version, title, items, enabled = true, action }: WhatsNewProps) {
  const [seen, setSeen, ready] = useStored('avlu:yenilik', '')
  const close = () => setSeen(version)
  return (
    <Dialog open={ready && enabled && seen !== version} onOpenChange={(o) => { if (!o) close() }} title={title} footer={<Button onClick={close}>{action}</Button>}>
      <ul className="space-y-5">
        {items.slice(0, 3).map((i, n) => (
          <li key={n}>
            {i.visual && <div className="mb-3 overflow-hidden rounded-field bg-sunken">{i.visual}</div>}
            <p className="text-body font-semibold">{i.title}</p>
            <p className="mt-0.5 text-small text-ink-2">{i.text}</p>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
