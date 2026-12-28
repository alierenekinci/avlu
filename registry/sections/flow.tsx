import type { ReactNode } from 'react'

/** Sırası olan akış: "Nasıl çalışır". Numara sıra olduğu için vardır; sırasız özellikleri buraya koyma. */
export function Flow({ steps }: { steps: { title: ReactNode; text: ReactNode; visual?: ReactNode }[] }) {
  return (
    <ol className="grid gap-x-8 gap-y-10 md:grid-cols-[repeat(var(--n),minmax(0,1fr))]" style={{ '--n': steps.length } as React.CSSProperties}>
      {steps.map((s, i) => (
        <li key={i} className="border-t border-line-strong pt-5">
          <h3 className="flex gap-3 text-title-3 font-semibold"><span className="text-ink-2 tabular-nums">{i + 1}.</span>{s.title}</h3>
          <p className="mt-2 max-w-[30em] text-body text-ink-2">{s.text}</p>
          {s.visual && <div className="mt-5">{s.visual}</div>}
        </li>
      ))}
    </ol>
  )
}
