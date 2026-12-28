import type { CSSProperties, ReactNode } from 'react'

export interface CompareProps {
  /** Ekran okuyucu için tablo adı */
  label: string
  columns: { name: ReactNode; note?: ReactNode; action?: ReactNode }[]
  rows: { label: string; values: (ReactNode | boolean)[] }[]
  yes?: string
  no?: string
}

/**
 * Yan yana karşılaştırma. Telefonda satır adı değerlerin üstüne çıkar, iki ya da üç ürün yana kaydırmadan karşılaştırılır.
 * Geniş ekranda ilk sütun sabit kalır.
 */
export function Compare({ label, columns, rows, yes = 'Var', no = 'Yok' }: CompareProps) {
  const cell = (v: ReactNode | boolean) =>
    v === true ? (
      <><svg viewBox="0 0 20 20" className="size-5 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg><span className="sr-only">{yes}</span></>
    ) : v === false ? (
      <><span aria-hidden className="text-ink-2">–</span><span className="sr-only">{no}</span></>
    ) : v
  // Izgaraya dönen tablo ekran okuyucuda tablo olmaktan çıkmasın diye roller açık yazılır.
  const row = 'max-sm:grid max-sm:grid-cols-[repeat(var(--columns),minmax(7.5rem,1fr))] max-sm:gap-x-4 max-sm:px-gutter'
  return (
    <div className="relative -mx-gutter overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table role="table" className="w-full border-collapse text-left max-sm:block max-sm:w-max max-sm:min-w-full sm:min-w-[40rem]" style={{ '--columns': columns.length } as CSSProperties}>
        <thead role="rowgroup" className="max-sm:block">
          <tr role="row" className={`align-bottom ${row}`}>
            <td role="cell" className="sticky left-0 z-1 w-[28%] min-w-40 bg-ground max-sm:hidden" />
            {columns.map((c, i) => (
              <th key={i} role="columnheader" scope="col" className="pb-6 font-normal sm:px-4 sm:last:pr-gutter">
                <span className="block text-title-3 font-semibold">{c.name}</span>
                {c.note && <span className="mt-1 block text-small text-ink-2">{c.note}</span>}
                {c.action && <span className="mt-4 block">{c.action}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-sm:block">
          {rows.map((r) => (
            <tr key={r.label} role="row" className={`border-t border-line ${row}`}>
              <th role="rowheader" scope="row" className="sticky left-0 z-1 bg-ground pt-4 text-small font-normal text-ink-2 max-sm:left-gutter max-sm:col-span-full max-sm:w-fit sm:py-4 sm:pr-4 sm:pl-gutter">{r.label}</th>
              {r.values.map((v, i) => <td key={i} role="cell" className="text-body max-sm:pt-1 max-sm:pb-4 sm:px-4 sm:py-4 sm:last:pr-gutter">{cell(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
