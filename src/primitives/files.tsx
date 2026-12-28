'use client'
import { File as FileIcon, FileAudio, FileImage, FileSpreadsheet, FileText, FileVideo, Upload, X } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { accepts, useFileDrop } from '../lib/file-drop.ts'
import { useFormat, useLabels } from '../lib/provider.tsx'
import { Button } from './button.tsx'

/** Uygun olanları verir, olmayanların nedenini döndürür. */
export function useFileCheck({ accept, maxSize }: { accept?: string; maxSize?: number }) {
  const t = useLabels()
  const format = useFormat()
  return (files: File[]) => {
    const problems: string[] = []
    const ok = files.filter((f) => {
      const problem = !accepts(f, accept) ? t.fileNotAccepted(f.name) : maxSize && f.size > maxSize ? t.fileTooLarge(f.name, format.bytes(maxSize)) : ''
      if (problem) problems.push(problem)
      return !problem
    })
    return { ok, problems }
  }
}

/** Dosya seçme ve sürükleyip bırakma alanı. Uymayan dosyanın adını ve nedenini kendisi yazar. */
export function FileDrop({ label, hint, accept, maxSize, multiple = true, onFiles, disabled, className }: {
  /** Verilmezse "Dosya seç ya da buraya sürükle" */
  label?: ReactNode
  /** "PDF ya da Excel, en çok 20 MB" */
  hint?: ReactNode
  accept?: string
  /** Bayt */
  maxSize?: number
  multiple?: boolean
  onFiles: (files: File[]) => void
  disabled?: boolean
  className?: string
}) {
  const t = useLabels()
  const id = useId()
  const check = useFileCheck({ accept, maxSize })
  const [problems, setProblems] = useState<string[]>([])
  const add = (files: File[]) => {
    if (disabled || files.length === 0) return
    const { ok, problems: found } = check(multiple ? files : files.slice(0, 1))
    setProblems(found)
    if (ok.length) onFiles(ok)
  }
  const { over, dropProps } = useFileDrop(add)
  return (
    <div className={cn('min-w-0', className)}>
      <label
        htmlFor={id}
        {...dropProps}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-panel border border-dashed border-line-strong px-6 py-8 text-center transition-colors hover:bg-sunken has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
          over && 'border-accent bg-accent-soft hover:bg-accent-soft',
          disabled && 'pointer-events-none opacity-50',
        )}
      >
        <Upload className="size-5 text-ink-2" aria-hidden />
        <span className="text-small font-medium">{over ? t.dropHere : (label ?? t.dropFiles)}</span>
        {hint && <span className="text-caption text-ink-2">{hint}</span>}
        <input id={id} type="file" accept={accept} multiple={multiple} disabled={disabled} className="sr-only" onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = '' }} />
      </label>
      {problems.length > 0 && <ul role="alert" className="mt-2 space-y-0.5 text-caption font-medium text-danger">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
    </div>
  )
}

export interface FileItem {
  id: string
  name: string
  /** Bayt */
  size?: number
  /** `uploading`: `progress` ölçülen yüzde. `processing`: yüklendi, okunuyor. */
  status: 'uploading' | 'processing' | 'done' | 'error'
  /** 0-1. Ölçülmüyorsa verme; çubuk akar */
  progress?: number
  /** Ne olduğu ve ne yapılacağı */
  error?: ReactNode
}

const kinds: [RegExp, typeof FileIcon][] = [
  [/\.(pdf|docx?|odt|rtf|txt|md)$/i, FileText], [/\.(xlsx?|csv|ods)$/i, FileSpreadsheet], [/\.(png|jpe?g|gif|webp|avif|svg|heic|tiff?)$/i, FileImage],
  [/\.(mp3|wav|m4a|ogg|aac)$/i, FileAudio], [/\.(mp4|mov|webm|mkv)$/i, FileVideo],
]

/** Yüklenen dosyalar. İlerleme ve hata dosyanın kendi satırında kalır; bildirimle kaybolmaz. */
export function FileList({ label, items, onRemove, onRetry, className }: {
  label: string
  items: FileItem[]
  onRemove?: (id: string) => void
  onRetry?: (id: string) => void
  className?: string
}) {
  const t = useLabels()
  const format = useFormat()
  if (items.length === 0) return null
  return (
    <ul aria-label={label} className={cn('divide-y divide-line border-y border-line', className)}>
      {items.map((f) => {
        const Icon = kinds.find(([re]) => re.test(f.name))?.[1] ?? FileIcon
        const busy = f.status === 'uploading' || f.status === 'processing'
        const state = f.status === 'processing' ? t.fileProcessing : f.status === 'uploading' ? (f.progress === undefined ? t.loading : format.percent(f.progress)) : f.status === 'error' ? t.fileFailed : format.bytes(f.size)
        return (
          <li key={f.id} className="flex items-center gap-3 py-2">
            <Icon className={cn('size-5 shrink-0', f.status === 'error' ? 'text-danger' : 'text-ink-2')} aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-small font-medium">{f.name}</span>
                <span className="shrink-0 text-caption text-ink-2 tabular-nums">{state}</span>
              </div>
              {busy && (
                <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-line" aria-hidden>
                  <span className={cn('block h-full rounded-full bg-accent transition-[width] duration-enter', (f.status === 'processing' || f.progress === undefined) && 'avlu-flow')} style={f.status === 'uploading' && f.progress !== undefined ? { width: `${f.progress * 100}%` } : undefined} />
                </span>
              )}
              {f.error && <p className="text-caption text-danger">{f.error}</p>}
              {f.status === 'error' && onRetry && <button type="button" onClick={() => onRetry(f.id)} className="avlu-hit mt-0.5 cursor-pointer rounded-sm text-caption font-medium text-accent underline underline-offset-4">{t.retry}</button>}
            </div>
            {onRemove && <Button size="icon-sm" variant="plain" className="text-ink-2" aria-label={t.removeFile(f.name)} onClick={() => onRemove(f.id)}><X aria-hidden /></Button>}
          </li>
        )
      })}
    </ul>
  )
}
