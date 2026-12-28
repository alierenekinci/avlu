import type { ReactNode } from 'react'

/** Ürün ekranını tarayıcı penceresinde gösterir. İçine ekran görüntüsü ya da ürünün gerçek parçalarını koy. */
export function BrowserFrame({ address, children }: { address: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-popup border border-line bg-ground">
      <div className="flex h-9 items-center gap-1.5 border-b border-line bg-sunken px-3" aria-hidden>
        {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-line" />)}
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-ground px-4 text-caption leading-6 text-ink-2">{address}</span>
        <span className="w-10" />
      </div>
      {children}
    </div>
  )
}
