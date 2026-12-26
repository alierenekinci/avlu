import type { ReactNode } from 'react'

export interface CompareProps {
  /** Ekran okuyucu için tablo adı */
  label: string
  columns: { name: ReactNode; note?: ReactNode; action?: ReactNode }[]
  rows: { label: string; values: (ReactNode | boolean)[] }[]
  yes?: string
  no?: string
}

/** Yan yana karşılaştırma. Telefonda ilk sütun sabit kalır, diğerleri yana kayar. */
export function Compare({ label, columns, rows, yes = 'Var', no = 'Yok' }: CompareProps) {
  const cell = (v: ReactNode | boolean) =>
    v === true ? (
      <><svg viewBox="0 0 20 20" className="size-5 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg><span className="sr-only">{yes}</span></>
    ) : v === false ? (
      <><span aria-hidden className="text-ink-2">–</span><span className="sr-only">{no}</span></>
    ) : v
  return (
    <div className="relative -mx-gutter overflow-x-auto px-gutter" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <thead>
          <tr className="align-bottom">
            <td className="sticky left-0 z-1 w-[28%] min-w-36 bg-ground" />
            {columns.map((c, i) => (
              <th key={i} scope="col" className="px-4 pb-6 font-normal">
                <span className="block text-title-3 font-semibold">{c.name}</span>
                {c.note && <span className="mt-1 block text-small text-ink-2">{c.note}</span>}
                {c.action && <span className="mt-4 block">{c.action}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-line">
              <th scope="row" className="sticky left-0 z-1 bg-ground py-4 pr-4 text-small font-normal text-ink-2">{r.label}</th>
              {r.values.map((v, i) => <td key={i} className="px-4 py-4 text-body">{cell(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
