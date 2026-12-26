import type { ReactNode } from 'react'

/** Ölçülmüş değerler. Her sayının yanında neyin nasıl ölçüldüğü yazar; kaynağı olmayan sayıyı koyma. */
export function Stats({ items }: { items: { value: ReactNode; text: ReactNode }[] }) {
  return (
    <dl className="border-t border-line">
      {items.map((s, i) => (
        <div key={i} className="grid items-baseline gap-x-10 gap-y-1 border-b border-line py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-8">
          <dt className="max-w-[32em] text-lead text-ink-2 md:order-2">{s.text}</dt>
          <dd className="text-title-1 font-semibold tabular-nums max-md:order-first">{s.value}</dd>
        </div>
      ))}
    </dl>
  )
}
