'use client'
import { cn } from '../lib/cn.ts'

export interface MatrixCell {
  /** Rengin koyuluğunu belirler */
  value: number
  /** Sayının altındaki kısa not */
  note?: string
  /** Ekran okuyucuya sayı ve nottan sonra söylenir: "lens sayısı ve en ucuz fiyat" */
  description?: string
}

export interface MatrixAxis {
  label: string
  hint?: string
  /** Kısa etiketin uzun hali; ekran okuyucuya etiketle birlikte söylenir */
  name?: string
}

export interface MatrixSelection {
  row: number | null
  column: number | null
}

/** Görünen metin adın içinde aynen geçer; yoksa sesle komut veren düğmeyi bulamaz. */
const axisName = ({ label, hint, name }: MatrixAxis) => (!hint && name?.includes(label) ? name : [label, hint, name].filter(Boolean).join(' '))

/**
 * İki boyutta dağılım: hangi kesişimde ne kadar kayıt var. Kutuya basınca kesişim, başlığa basınca satır ya da
 * sütun seçilir; aynı yere tekrar basınca seçim kalkar. Renk yanında sayı da yazar.
 */
export function HeatMatrix({ label, corner, columns, rows, cells, selection, onSelectionChange, className }: {
  label: string
  /** Satır başlıklarının adı (ekran okuyucu) */
  corner: string
  columns: MatrixAxis[]
  rows: MatrixAxis[]
  /** cells[satır][sütun]; kayıt yoksa null */
  cells: (MatrixCell | null)[][]
  selection: MatrixSelection
  onSelectionChange: (selection: MatrixSelection) => void
  className?: string
}) {
  const max = Math.max(1, ...cells.flat().map((c) => c?.value ?? 0))
  const any = selection.row !== null || selection.column !== null
  const pick = (row: number | null, column: number | null) =>
    onSelectionChange(selection.row === row && selection.column === column ? { row: null, column: null } : { row, column })
  const head = 'w-full cursor-pointer rounded-md px-1 text-caption font-medium text-ink hover:bg-sunken aria-pressed:bg-ink aria-pressed:text-ground [&[aria-pressed=true]_span]:text-ground'
  return (
    <table className={cn('w-full table-fixed self-start border-separate border-spacing-[3px]', className)}>
      <caption className="sr-only">{label}</caption>
      <thead>
        <tr className="align-bottom">
          <th scope="col" className="w-17 p-0"><span className="sr-only">{corner}</span></th>
          {columns.map((c, i) => (
            <th key={c.label} scope="col" className="p-0">
              <button type="button" aria-pressed={selection.column === i && selection.row === null} aria-label={axisName(c)} onClick={() => pick(null, i)} className={cn(head, 'min-h-11 px-0 py-1 text-center leading-tight tracking-tight')}>
                {c.label}
                {c.hint && ' '}
                {c.hint && <span className="block font-normal text-ink-2">{c.hint}</span>}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, j) => (
          <tr key={r.label}>
            <th scope="row" className="p-0">
              <button type="button" aria-pressed={selection.row === j && selection.column === null} aria-label={axisName(r)} onClick={() => pick(j, null)} className={cn(head, 'min-h-13 text-left leading-tight tracking-tight tabular-nums')}>{r.label}</button>
            </th>
            {columns.map((c, i) => {
              const cell = cells[j]?.[i] ?? null
              const inside = any && (selection.row === null || selection.row === j) && (selection.column === null || selection.column === i)
              return (
                <td key={c.label} className="p-0">
                  {cell === null ? (
                    <div className="grid min-h-13 place-items-center rounded-md border border-dashed border-line text-small text-ink-2"><span aria-hidden>–</span><span className="sr-only">0</span></div>
                  ) : (
                    <button
                      type="button"
                      aria-pressed={selection.row === j && selection.column === i}
                      aria-label={`${c.name ?? c.label}, ${r.name ?? r.label}: ${[cell.value, cell.note].filter((x) => x != null).join(' ')}${cell.description ? `${cell.note ? ',' : ''} ${cell.description}` : ''}`}
                      onClick={() => pick(j, i)}
                      style={{ '--k': `${Math.round(8 + (cell.value / max) * 36)}%` } as React.CSSProperties}
                      className={cn(
                        'grid min-h-13 w-full cursor-pointer place-content-center rounded-md bg-[color-mix(in_oklab,var(--avlu-accent)_var(--k),var(--avlu-surface))] text-center leading-tight text-ink transition-colors hover:outline-2 hover:outline-ink-2',
                        inside && 'bg-accent text-accent-ink hover:outline-accent',
                      )}
                    >
                      <span className="text-body font-semibold tabular-nums">{cell.value}</span>
                      {cell.note && ' '}
                      {cell.note && <span className="text-caption tracking-tight whitespace-nowrap">{cell.note}</span>}
                    </button>
                  )}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
